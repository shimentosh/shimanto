import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  AdminUpdate,
  PublicUpdate,
  PublicUpdatePart,
  UpdateEdit,
  UpdateInput,
  UpdateStatus,
} from '@shimanto/types';
import { type Actor, AuditService } from '../audit/audit.service.js';
import { unprocessable } from '../common/validate.js';
import type { Prisma } from '../generated/prisma/client.js';
import { JobsService } from '../jobs/jobs.types.js';
import { toPublicMedia } from '../media/media.mapper.js';
import { StorageService } from '../media/storage.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

const include = {
  image: true,
  _count: { select: { replies: true } },
} satisfies Prisma.UpdateInclude;
type Row = Prisma.UpdateGetPayload<{ include: typeof include }>;

/** A thread's first post with its published replies, oldest first. */
const publicInclude = {
  image: true,
  replies: {
    where: { status: 'PUBLISHED' },
    include: { image: true },
    orderBy: [{ publishedAt: 'asc' }, { createdAt: 'asc' }],
  },
} satisfies Prisma.UpdateInclude;
type PublicRow = Prisma.UpdateGetPayload<{ include: typeof publicInclude }>;

/** How many updates the site's timeline reads at once. */
const PUBLIC_LIMIT = 200;

/**
 * Updates: short posts on the site's timeline, like tweets, next to the blog posts, tools and
 * skills. The owner writes them in the admin or has a bot post them through the MCP.
 */
@Injectable()
export class UpdatesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly jobs: JobsService,
    private readonly storage: StorageService,
  ) {}

  private toAdmin(u: Row): AdminUpdate {
    return {
      id: u.id,
      body: u.body,
      link: u.link,
      linkLabel: u.linkLabel,
      image: toPublicMedia(u.image, this.storage.publicUrl),
      pinned: u.pinned,
      status: u.status,
      publishedAt: u.publishedAt?.toISOString() ?? null,
      parentId: u.parentId,
      replies: u._count.replies,
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
    };
  }

  private toPart(u: PublicRow | PublicRow['replies'][number]): PublicUpdatePart {
    return {
      id: u.id,
      body: u.body,
      link: u.link,
      linkLabel: u.linkLabel,
      image: toPublicMedia(u.image, this.storage.publicUrl),
      publishedAt: (u.publishedAt ?? u.createdAt).toISOString(),
    };
  }

  private toPublic(u: PublicRow): PublicUpdate {
    return { ...this.toPart(u), pinned: u.pinned, thread: u.replies.map((r) => this.toPart(r)) };
  }

  /** Published threads (a single post is a thread of one), pinned on top, then newest first. */
  async publicList(): Promise<PublicUpdate[]> {
    const rows = await this.prisma.update.findMany({
      where: { status: 'PUBLISHED', parentId: null },
      include: publicInclude,
      orderBy: [{ pinned: 'desc' }, { publishedAt: 'desc' }],
      take: PUBLIC_LIMIT,
    });
    return rows.map((u) => this.toPublic(u));
  }

  /** One thread for its own page; a reply's id opens the thread it belongs to. */
  async publicGet(id: string): Promise<PublicUpdate> {
    const row = await this.prisma.update.findFirst({
      where: { id, status: 'PUBLISHED' },
      select: { parentId: true },
    });
    const head = row
      ? await this.prisma.update.findFirst({
          where: { id: row.parentId ?? id, status: 'PUBLISHED' },
          include: publicInclude,
        })
      : null;
    if (!head) throw new NotFoundException('No such post');
    return this.toPublic(head);
  }

  async list(query: { status?: UpdateStatus } = {}): Promise<AdminUpdate[]> {
    const rows = await this.prisma.update.findMany({
      where: query.status ? { status: query.status } : {},
      include,
      orderBy: [
        { pinned: 'desc' },
        { publishedAt: { sort: 'desc', nulls: 'first' } },
        { createdAt: 'desc' },
      ],
      take: 500,
    });
    return rows.map((u) => this.toAdmin(u));
  }

  private async row(id: string): Promise<Row> {
    const row = await this.prisma.update.findUnique({ where: { id }, include });
    if (!row) throw new NotFoundException('No such update');
    return row;
  }

  async get(id: string): Promise<AdminUpdate> {
    return this.toAdmin(await this.row(id));
  }

  /** The picture must be a public image from the media library. */
  private async assertImage(imageId?: string | null) {
    if (!imageId) return;
    const media = await this.prisma.media.findUnique({ where: { id: imageId } });
    if (!media || !media.mimeType.startsWith('image/') || media.key.startsWith('private/')) {
      unprocessable('The picture must be a public image uploaded to the media library', 'imageId');
    }
  }

  /** A date in the future would sit above everything until then: not allowed. */
  private when(iso: string | null | undefined): Date | null | undefined {
    if (iso === undefined || iso === null) return iso;
    const date = new Date(iso);
    if (date.getTime() > Date.now() + 5 * 60_000) {
      unprocessable('The date can’t be in the future', 'publishedAt');
    }
    return date;
  }

  /** A reply goes under a thread's first post, never under another reply. */
  private async assertParent(parentId?: string | null) {
    if (!parentId) return;
    const parent = await this.prisma.update.findUnique({ where: { id: parentId } });
    if (!parent || parent.parentId) {
      unprocessable('Reply to the first post of a thread', 'parentId');
    }
  }

  async create(input: UpdateInput, actor: Actor): Promise<AdminUpdate> {
    await this.assertImage(input.imageId);
    await this.assertParent(input.parentId);
    const at = this.when(input.publishedAt);
    const update = await this.prisma.update.create({
      data: {
        body: input.body,
        link: input.link ?? null,
        linkLabel: input.linkLabel ?? null,
        imageId: input.imageId ?? null,
        pinned: input.parentId ? false : input.pinned,
        status: input.status,
        parentId: input.parentId ?? null,
        publishedAt: at ?? (input.status === 'PUBLISHED' ? new Date() : null),
      },
      include,
    });
    await this.audit.record(actor, 'update.create', 'Update', update.id);
    if (update.status === 'PUBLISHED') await this.revalidate();
    return this.toAdmin(update);
  }

  async edit(id: string, input: UpdateEdit, actor: Actor): Promise<AdminUpdate> {
    const before = await this.row(id);
    if (input.imageId) await this.assertImage(input.imageId);
    const at = this.when(input.publishedAt);
    const publishing = input.status === 'PUBLISHED' && before.status !== 'PUBLISHED';
    const update = await this.prisma.update.update({
      where: { id: before.id },
      data: {
        body: input.body,
        link: input.link,
        linkLabel: input.linkLabel,
        imageId: input.imageId,
        // Only a thread's first post can be pinned.
        pinned: before.parentId ? undefined : input.pinned,
        status: input.status,
        publishedAt:
          at !== undefined ? at : publishing && !before.publishedAt ? new Date() : undefined,
      },
      include,
    });
    await this.audit.record(actor, 'update.edit', 'Update', update.id, {
      fields: Object.keys(input),
    });
    if (before.status === 'PUBLISHED' || update.status === 'PUBLISHED') await this.revalidate();
    return this.toAdmin(update);
  }

  async remove(id: string, actor: Actor): Promise<void> {
    const update = await this.row(id);
    await this.prisma.update.delete({ where: { id: update.id } });
    await this.audit.record(actor, 'update.delete', 'Update', update.id);
    if (update.status === 'PUBLISHED') await this.revalidate();
  }

  /** The site caches the timeline; this refreshes it right away. */
  private revalidate() {
    return this.jobs.enqueue('web.revalidate', { tags: ['updates'] });
  }
}
