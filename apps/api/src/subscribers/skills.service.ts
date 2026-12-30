import { Injectable, NotFoundException } from '@nestjs/common';
import {
  type AdminSkill,
  type PublicMedia,
  type PublicSkill,
  SKILL_PREVIEW_LINES,
  type SkillExample,
  type SkillAgent,
  type SkillCategory,
  type SkillDownload,
  type SkillInput,
  type SkillStatus,
  type SkillUpdate,
} from '@shimanto/types';
import { type Actor, AuditService } from '../audit/audit.service.js';
import { unprocessable } from '../common/validate.js';
import { Prisma } from '../generated/prisma/client.js';
import { JobsService } from '../jobs/jobs.types.js';
import { toPublicMedia } from '../media/media.mapper.js';
import { StorageService } from '../media/storage.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SubscribersService } from './subscribers.service.js';

const include = {
  file: true,
  cover: true,
  images: { include: { media: true }, orderBy: { order: 'asc' } },
} satisfies Prisma.SkillInclude;
type Row = Prisma.SkillGetPayload<{ include: typeof include }>;

/**
 * The free skills library at /skills: AI skills sorted onto shelves. Anyone can browse them; the
 * download needs a confirmed subscriber, which is how the library grows the email list.
 */
@Injectable()
export class SkillsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly jobs: JobsService,
    private readonly storage: StorageService,
    private readonly subscribers: SubscribersService,
  ) {}

  private toPublic(s: Row): PublicSkill {
    return {
      slug: s.slug,
      name: s.name,
      summary: s.summary,
      description: s.description,
      category: s.category as SkillCategory,
      tags: s.tags,
      agents: s.agents as SkillAgent[],
      preview: s.content ? s.content.split('\n').slice(0, SKILL_PREVIEW_LINES).join('\n') : null,
      lines: s.content ? s.content.split('\n').length : 0,
      hasFile: Boolean(s.file),
      version: s.version,
      cover: toPublicMedia(s.cover, this.storage.publicUrl),
      gallery: s.images
        .map((i) => toPublicMedia(i.media, this.storage.publicUrl))
        .filter((m): m is PublicMedia => m !== null),
      videoUrl: s.videoUrl,
      demoUrl: s.demoUrl,
      examples: (s.examples as unknown as SkillExample[]) ?? [],
      requirements: s.requirements,
      featured: s.featured,
      downloads: s.downloads,
      publishedAt: s.publishedAt?.toISOString() ?? null,
      updatedAt: s.updatedAt.toISOString(),
    };
  }

  private toAdmin(s: Row): AdminSkill {
    return {
      ...this.toPublic(s),
      id: s.id,
      content: s.content,
      status: s.status,
      file: s.file ? { id: s.file.id, filename: s.file.filename, size: s.file.size } : null,
      createdAt: s.createdAt.toISOString(),
    };
  }

  // ───────────── Public ─────────────

  async publicList(): Promise<PublicSkill[]> {
    const rows = await this.prisma.skill.findMany({
      where: { status: 'PUBLISHED' },
      include,
      orderBy: [{ featured: 'desc' }, { downloads: 'desc' }, { name: 'asc' }],
    });
    return rows.map((s) => this.toPublic(s));
  }

  async publicGet(slug: string): Promise<PublicSkill> {
    const row = await this.prisma.skill.findFirst({
      where: { slug, status: 'PUBLISHED' },
      include,
    });
    if (!row) throw new NotFoundException(`No skill "${slug}"`);
    return this.toPublic(row);
  }

  /** A confirmed subscriber's download: a 5-minute link to the zip, or the SKILL.md text. */
  async download(slug: string, token: string): Promise<SkillDownload> {
    const subscriber = await this.subscribers.confirmed(token);
    const skill = await this.prisma.skill.findFirst({
      where: { slug, status: 'PUBLISHED' },
      include,
    });
    if (!skill) throw new NotFoundException(`No skill "${slug}"`);
    await this.prisma.$transaction([
      this.prisma.skillDownload.create({
        data: { skillId: skill.id, subscriberId: subscriber.id },
      }),
      this.prisma.skill.update({
        where: { id: skill.id },
        data: { downloads: { increment: 1 } },
      }),
    ]);
    if (skill.file) {
      return {
        kind: 'url',
        url: await this.storage.signedDownloadUrl(skill.file.key, skill.file.filename),
      };
    }
    return { kind: 'markdown', filename: `${skill.slug}.md`, content: skill.content ?? '' };
  }

  // ───────────── Admin ─────────────

  async list(query: { status?: SkillStatus; category?: SkillCategory; q?: string } = {}) {
    const rows = await this.prisma.skill.findMany({
      where: {
        ...(query.status ? { status: query.status } : {}),
        ...(query.category ? { category: query.category } : {}),
        ...(query.q
          ? {
              OR: [
                { name: { contains: query.q, mode: 'insensitive' } },
                { slug: { contains: query.q, mode: 'insensitive' } },
                { summary: { contains: query.q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include,
      orderBy: { updatedAt: 'desc' },
    });
    return rows.map((s) => this.toAdmin(s));
  }

  private async row(id: string): Promise<Row> {
    // Admin tools (and the MCP) may name a skill by id or slug.
    const row = await this.prisma.skill.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include,
    });
    if (!row) throw new NotFoundException('Skill not found');
    return row;
  }

  async get(id: string): Promise<AdminSkill> {
    return this.toAdmin(await this.row(id));
  }

  /** A downloadable file must be a private upload (Admin → Files), not a public image. */
  private async assertFile(fileId?: string | null) {
    if (!fileId) return;
    const media = await this.prisma.media.findUnique({ where: { id: fileId } });
    if (!media || !media.key.startsWith('private/')) {
      unprocessable('Attach a private file uploaded in Admin → Files', 'fileId');
    }
  }

  /** The cover and screenshots: public images from the media library, each once. */
  private async assertImages(coverId?: string | null, galleryIds: string[] = []) {
    if (new Set(galleryIds).size !== galleryIds.length) {
      unprocessable('The same image is in the screenshots twice', 'galleryIds');
    }
    const ids = [...new Set([...(coverId ? [coverId] : []), ...galleryIds])];
    if (ids.length === 0) return;
    const media = await this.prisma.media.findMany({ where: { id: { in: ids } } });
    const ok = media.filter(
      (m) => m.mimeType.startsWith('image/') && !m.key.startsWith('private/'),
    );
    if (ok.length !== ids.length) {
      unprocessable(
        'Images must be public images uploaded to the media library',
        coverId && !ok.some((m) => m.id === coverId) ? 'coverId' : 'galleryIds',
      );
    }
  }

  async create(input: SkillInput, actor: Actor): Promise<AdminSkill> {
    if (!input.content?.trim() && !input.fileId) {
      unprocessable('A skill needs its SKILL.md text or an attached zip', 'content');
    }
    await this.assertFile(input.fileId);
    await this.assertImages(input.coverId, input.galleryIds);
    try {
      const skill = await this.prisma.skill.create({
        data: {
          slug: input.slug,
          name: input.name,
          summary: input.summary,
          description: input.description ?? null,
          category: input.category,
          tags: input.tags,
          agents: input.agents,
          content: input.content ?? null,
          fileId: input.fileId ?? null,
          version: input.version ?? null,
          coverId: input.coverId ?? null,
          videoUrl: input.videoUrl ?? null,
          demoUrl: input.demoUrl ?? null,
          examples: input.examples,
          requirements: input.requirements,
          images: { create: input.galleryIds.map((mediaId, order) => ({ mediaId, order })) },
          featured: input.featured,
        },
        include,
      });
      await this.audit.record(actor, 'skill.create', 'Skill', skill.id, { slug: skill.slug });
      return this.toAdmin(skill);
    } catch (error) {
      throw this.slugConflict(error);
    }
  }

  async update(id: string, input: SkillUpdate, actor: Actor): Promise<AdminSkill> {
    const before = await this.row(id);
    if (input.fileId) await this.assertFile(input.fileId);
    await this.assertImages(input.coverId, input.galleryIds);
    const content = input.content === undefined ? before.content : input.content;
    const fileId = input.fileId === undefined ? before.fileId : input.fileId;
    if (!content?.trim() && !fileId) {
      unprocessable('A skill needs its SKILL.md text or an attached zip', 'content');
    }
    try {
      const skill = await this.prisma.skill.update({
        where: { id: before.id },
        data: {
          ...(input.galleryIds && {
            images: {
              deleteMany: {},
              create: input.galleryIds.map((mediaId, order) => ({ mediaId, order })),
            },
          }),
          coverId: input.coverId,
          videoUrl: input.videoUrl,
          demoUrl: input.demoUrl,
          examples: input.examples,
          requirements: input.requirements,
          slug: input.slug,
          name: input.name,
          summary: input.summary,
          description: input.description,
          category: input.category,
          tags: input.tags,
          agents: input.agents,
          content: input.content,
          fileId: input.fileId,
          version: input.version,
          featured: input.featured,
        },
        include,
      });
      await this.audit.record(actor, 'skill.update', 'Skill', skill.id, {
        fields: Object.keys(input),
      });
      if (before.status === 'PUBLISHED') await this.revalidate(before.slug, skill.slug);
      return this.toAdmin(skill);
    } catch (error) {
      throw this.slugConflict(error);
    }
  }

  async setStatus(id: string, status: SkillStatus, actor: Actor): Promise<AdminSkill> {
    const before = await this.row(id);
    const skill = await this.prisma.skill.update({
      where: { id: before.id },
      data: {
        status,
        ...(status === 'PUBLISHED' && !before.publishedAt ? { publishedAt: new Date() } : {}),
      },
      include,
    });
    await this.audit.record(actor, `skill.${status.toLowerCase()}`, 'Skill', skill.id);
    await this.revalidate(skill.slug);
    return this.toAdmin(skill);
  }

  async remove(id: string, actor: Actor): Promise<void> {
    const skill = await this.row(id);
    await this.prisma.skill.delete({ where: { id: skill.id } });
    await this.audit.record(actor, 'skill.delete', 'Skill', skill.id, { slug: skill.slug });
    if (skill.status === 'PUBLISHED') await this.revalidate(skill.slug);
  }

  private slugConflict(error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      try {
        unprocessable('Another skill already uses this slug', 'slug');
      } catch (conflict) {
        return conflict;
      }
    }
    return error;
  }

  /** The site caches the library; this refreshes it (and the skill's own page) right away. */
  private revalidate(...slugs: string[]) {
    const tags = new Set(['skills', ...slugs.map((slug) => `skills:${slug}`)]);
    return this.jobs.enqueue('web.revalidate', { tags: [...tags] });
  }
}
