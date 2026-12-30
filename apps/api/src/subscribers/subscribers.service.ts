import { createHash, randomBytes } from 'node:crypto';
import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type {
  AdminSubscriber,
  SubscribeInput,
  SubscriberAccess,
  SubscriberStats,
  SubscriberStatus,
} from '@shimanto/types';
import { type Actor, AuditService } from '../audit/audit.service.js';
import { ENV } from '../config/config.module.js';
import type { Env } from '../config/env.js';
import { Prisma, type Subscriber } from '../generated/prisma/client.js';
import { EmailService } from '../mail/email.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

/** Emails one address can be sent in an hour, however often the form is sent. */
const EMAILS_PER_HOUR = 4;

/** How long the site's list of free tools is kept before it is read again. */
const TOOLS_TTL_MS = 10 * 60_000;

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

const csvCell = (value: unknown) => {
  const s = value == null ? '' : String(value);
  // Leading = + - @ would run as a formula in a spreadsheet.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

/**
 * The email list. Anyone can join from the site (one field); the emailed link confirms the inbox
 * and gives that browser a token that unlocks every free skill. Only confirmed emails count as
 * subscribers in the admin's totals.
 */
@Injectable()
export class SubscribersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly email: EmailService,
    private readonly audit: AuditService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  private tools: { at: number; names: Map<string, string> } | null = null;

  /**
   * The free tools on the site (slug → name), read from its public /tools.json feed. The tools
   * live in the site's code, not here; names come from there so an email never carries text a
   * visitor typed. Unreachable site: an empty list, and the email links to the library instead.
   */
  private async freeTools(): Promise<Map<string, string>> {
    if (this.tools && Date.now() - this.tools.at < TOOLS_TTL_MS) return this.tools.names;
    const names = new Map<string, string>();
    try {
      const res = await fetch(`${this.env.SITE_URL.replace(/\/+$/, '')}/tools.json`, {
        signal: AbortSignal.timeout(3000),
      });
      if (res.ok) {
        const body = (await res.json()) as {
          tools?: Array<{ slug?: unknown; name?: unknown; free?: unknown }>;
        };
        for (const t of body.tools ?? []) {
          if (t.free === true && typeof t.slug === 'string' && typeof t.name === 'string') {
            names.set(t.slug, t.name.slice(0, 80));
          }
        }
      }
    } catch {
      // Keep the empty list; try again next time.
    }
    if (names.size > 0) this.tools = { at: Date.now(), names };
    return names;
  }

  /** Public: join the list and get the asked-for skill by email. Always answers the same way. */
  async subscribe(input: SubscribeInput): Promise<{ ok: true }> {
    // Bots that fill the hidden field get a normal-looking success and nothing is stored.
    if (input.website) return { ok: true };
    const email = input.email.trim().toLowerCase();

    const skill = input.skill
      ? await this.prisma.skill.findFirst({
          where: { slug: input.skill, status: 'PUBLISHED' },
          select: { slug: true, name: true },
        })
      : null;
    const toolName = !skill && input.tool ? (await this.freeTools()).get(input.tool) : undefined;
    const tool = input.tool && toolName ? { slug: input.tool, name: toolName } : null;

    const existing = await this.prisma.subscriber.findUnique({ where: { email } });
    // Anyone can type any email here, so a name already on file is never overwritten; asking
    // again after unsubscribing is opting back in (the emailed link confirms it).
    const reopen = existing?.status === 'UNSUBSCRIBED';
    const subscriber = existing
      ? reopen || !existing.name
        ? await this.prisma.subscriber.update({
            where: { id: existing.id },
            data: {
              ...(!existing.name && { name: input.name }),
              ...(reopen && { status: 'PENDING' as const, unsubscribedAt: null }),
            },
          })
        : existing
      : await this.create(email, input, skill?.slug ?? (tool ? `tool:${tool.slug}` : null));

    const recent = await this.prisma.subscriberToken.count({
      where: { subscriberId: subscriber.id, createdAt: { gte: new Date(Date.now() - 3600_000) } },
    });
    if (recent >= EMAILS_PER_HOUR) return { ok: true };

    const token = randomBytes(32).toString('base64url');
    const row = await this.prisma.subscriberToken.create({
      data: { subscriberId: subscriber.id, tokenHash: hashToken(token) },
    });
    const site = this.env.SITE_URL.replace(/\/+$/, '');
    const access = new URL(tool ? `${site}/tools/access` : `${site}/skills/access`);
    access.searchParams.set('token', token);
    if (skill) access.searchParams.set('skill', skill.slug);
    if (tool) access.searchParams.set('tool', tool.slug);
    await this.email.send('skillAccess', {
      to: email,
      idempotencyKey: `subscriber:${subscriber.id}:access:${row.id}`,
      data: {
        name: subscriber.name,
        skill: skill?.name ?? null,
        tool: tool?.name ?? null,
        url: access.toString(),
        libraryUrl: `${site}/skills`,
        unsubscribeUrl: `${site}/skills/unsubscribe?token=${encodeURIComponent(token)}`,
      },
    });
    return { ok: true };
  }

  private async create(email: string, input: SubscribeInput, firstSkill: string | null) {
    try {
      return await this.prisma.subscriber.create({
        data: {
          email,
          name: input.name,
          source: input.source ?? null,
          firstSkill,
          utm: input.utm ?? Prisma.JsonNull,
          locale: input.locale,
        },
      });
    } catch (error) {
      // Two submits at once: the other one created it.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return this.prisma.subscriber.findUniqueOrThrow({ where: { email } });
      }
      throw error;
    }
  }

  private async byToken(token: string): Promise<Subscriber & { tokenId: string }> {
    const row = await this.prisma.subscriberToken.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { subscriber: true },
    });
    if (!row) throw new NotFoundException('This link is not valid');
    return { ...row.subscriber, tokenId: row.id };
  }

  /**
   * The emailed link, opened: confirms the inbox (first time) and answers who it is, so the site
   * can keep the token in a cookie. An unsubscribed email stays unsubscribed.
   */
  async redeem(token: string): Promise<SubscriberAccess> {
    const subscriber = await this.byToken(token);
    await this.prisma.subscriberToken.update({
      where: { id: subscriber.tokenId },
      data: { lastUsedAt: new Date() },
    });
    if (subscriber.status === 'PENDING') {
      const confirmed = await this.prisma.subscriber.update({
        where: { id: subscriber.id },
        data: { status: 'CONFIRMED', confirmedAt: subscriber.confirmedAt ?? new Date() },
      });
      return { email: confirmed.email, status: confirmed.status };
    }
    return { email: subscriber.email, status: subscriber.status };
  }

  /** For a download: the confirmed subscriber this token belongs to. */
  async confirmed(token: string): Promise<Subscriber> {
    const subscriber = await this.byToken(token).catch(() => null);
    if (!subscriber || subscriber.status !== 'CONFIRMED') {
      throw new ForbiddenException('Enter your email to get this skill');
    }
    return subscriber;
  }

  async unsubscribe(token: string): Promise<{ ok: true }> {
    const subscriber = await this.byToken(token);
    if (subscriber.status !== 'UNSUBSCRIBED') {
      await this.prisma.subscriber.update({
        where: { id: subscriber.id },
        data: { status: 'UNSUBSCRIBED', unsubscribedAt: new Date() },
      });
    }
    return { ok: true };
  }

  // ───────────── Admin ─────────────

  private where(query: { status?: SubscriberStatus; q?: string }): Prisma.SubscriberWhereInput {
    return {
      ...(query.status ? { status: query.status } : {}),
      ...(query.q
        ? {
            OR: [
              { email: { contains: query.q, mode: 'insensitive' } },
              { name: { contains: query.q, mode: 'insensitive' } },
              { source: { contains: query.q, mode: 'insensitive' } },
              { firstSkill: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
  }

  async list(query: {
    status?: SubscriberStatus;
    q?: string;
    limit: number;
    cursor?: string;
  }): Promise<{ items: AdminSubscriber[]; nextCursor: string | null; total: number }> {
    const where = this.where(query);
    const [rows, total] = await Promise.all([
      this.prisma.subscriber.findMany({
        where,
        include: { _count: { select: { downloads: true } } },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: query.limit + 1,
        ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
      }),
      this.prisma.subscriber.count({ where }),
    ]);
    const page = rows.slice(0, query.limit);
    const customers = new Set(
      (
        await this.prisma.customer.findMany({
          where: { email: { in: page.map((s) => s.email) } },
          select: { email: true },
        })
      ).map((c) => c.email.toLowerCase()),
    );
    return {
      items: page.map((s) => this.toAdmin(s, s._count.downloads, customers.has(s.email))),
      nextCursor: rows.length > query.limit ? (page.at(-1)?.id ?? null) : null,
      total,
    };
  }

  private toAdmin(s: Subscriber, downloads: number, customer: boolean): AdminSubscriber {
    return {
      id: s.id,
      email: s.email,
      name: s.name,
      status: s.status,
      source: s.source,
      firstSkill: s.firstSkill,
      utm: (s.utm as Record<string, string> | null) ?? null,
      locale: s.locale,
      downloads,
      customer,
      confirmedAt: s.confirmedAt?.toISOString() ?? null,
      unsubscribedAt: s.unsubscribedAt?.toISOString() ?? null,
      createdAt: s.createdAt.toISOString(),
    };
  }

  async stats(): Promise<SubscriberStats> {
    const day = 86_400_000;
    const since = (days: number) => new Date(Date.now() - days * day);
    const [byStatus, last7Days, last30Days, sources, skills] = await Promise.all([
      this.prisma.subscriber.groupBy({ by: ['status'], _count: { _all: true } }),
      this.prisma.subscriber.count({
        where: { status: 'CONFIRMED', confirmedAt: { gte: since(7) } },
      }),
      this.prisma.subscriber.count({
        where: { status: 'CONFIRMED', confirmedAt: { gte: since(30) } },
      }),
      this.prisma.subscriber.groupBy({
        by: ['source'],
        where: { status: 'CONFIRMED' },
        _count: { _all: true },
        orderBy: { _count: { source: 'desc' } },
        take: 8,
      }),
      this.prisma.subscriber.groupBy({
        by: ['firstSkill'],
        where: { status: 'CONFIRMED', firstSkill: { not: null } },
        _count: { _all: true },
        orderBy: { _count: { firstSkill: 'desc' } },
        take: 8,
      }),
    ]);
    const count = (status: SubscriberStatus) =>
      byStatus.find((row) => row.status === status)?._count._all ?? 0;
    return {
      total: byStatus.reduce((sum, row) => sum + row._count._all, 0),
      confirmed: count('CONFIRMED'),
      pending: count('PENDING'),
      unsubscribed: count('UNSUBSCRIBED'),
      last7Days,
      last30Days,
      topSources: sources.map((row) => ({
        source: row.source ?? '(unknown)',
        count: row._count._all,
      })),
      topSkills: skills.map((row) => ({ skill: row.firstSkill ?? '', count: row._count._all })),
    };
  }

  /** Every subscriber matching the filter, as CSV, for a spreadsheet or an email tool. */
  async exportCsv(query: { status?: SubscriberStatus; q?: string }): Promise<string> {
    const rows = await this.prisma.subscriber.findMany({
      where: this.where(query),
      orderBy: { createdAt: 'desc' },
    });
    const header = [
      'email',
      'name',
      'status',
      'source',
      'first_skill',
      'confirmed_at',
      'created_at',
    ];
    const lines = rows.map((s) =>
      [
        s.email,
        s.name,
        s.status,
        s.source,
        s.firstSkill,
        s.confirmedAt?.toISOString(),
        s.createdAt.toISOString(),
      ]
        .map(csvCell)
        .join(','),
    );
    return [header.join(','), ...lines].join('\n') + '\n';
  }

  async remove(id: string, actor: Actor): Promise<void> {
    const subscriber = await this.prisma.subscriber.findUnique({ where: { id } });
    if (!subscriber) throw new NotFoundException('Subscriber not found');
    await this.prisma.subscriber.delete({ where: { id } });
    await this.audit.record(actor, 'subscriber.delete', 'Subscriber', id, {
      email: subscriber.email,
    });
  }
}
