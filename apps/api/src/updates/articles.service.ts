import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  AdminArticle,
  ArticleEdit,
  ArticleInput,
  ArticleStatus,
  PublicArticle,
} from '@shimanto/types';
import { type Actor, AuditService } from '../audit/audit.service.js';
import { unprocessable } from '../common/validate.js';
import { Prisma } from '../generated/prisma/client.js';
import { JobsService } from '../jobs/jobs.types.js';
import { toPublicMedia } from '../media/media.mapper.js';
import { StorageService } from '../media/storage.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

const include = { cover: true } satisfies Prisma.ArticleInclude;
type Row = Prisma.ArticleGetPayload<{ include: typeof include }>;

/**
 * Blog posts kept here rather than in the site's code, so the admin or a bot (through the MCP) can
 * write and publish them without a deploy. The site's blog lists them with the posts in its code.
 */
@Injectable()
export class ArticlesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly jobs: JobsService,
    private readonly storage: StorageService,
  ) {}

  private toAdmin(a: Row): AdminArticle {
    return {
      id: a.id,
      slug: a.slug,
      title: a.title,
      summary: a.summary,
      body: a.body,
      category: a.category as AdminArticle['category'],
      tags: a.tags,
      cover: toPublicMedia(a.cover, this.storage.publicUrl),
      featured: a.featured,
      status: a.status,
      publishedAt: a.publishedAt?.toISOString() ?? null,
      updatedAt: a.updatedAt.toISOString(),
      createdAt: a.createdAt.toISOString(),
    };
  }

  private toPublic(a: Row): PublicArticle {
    const { id: _id, status: _status, createdAt: _created, ...rest } = this.toAdmin(a);
    return { ...rest, publishedAt: rest.publishedAt ?? a.createdAt.toISOString() };
  }

  async publicList(): Promise<PublicArticle[]> {
    const rows = await this.prisma.article.findMany({
      where: { status: 'PUBLISHED' },
      include,
      orderBy: { publishedAt: 'desc' },
    });
    return rows.map((a) => this.toPublic(a));
  }

  async publicGet(slug: string): Promise<PublicArticle> {
    const row = await this.prisma.article.findFirst({
      where: { slug, status: 'PUBLISHED' },
      include,
    });
    if (!row) throw new NotFoundException(`No article "${slug}"`);
    return this.toPublic(row);
  }

  async list(query: { status?: ArticleStatus } = {}): Promise<AdminArticle[]> {
    const rows = await this.prisma.article.findMany({
      where: query.status ? { status: query.status } : {},
      include,
      orderBy: { updatedAt: 'desc' },
    });
    return rows.map((a) => this.toAdmin(a));
  }

  /** By id or slug, as the MCP names articles either way. */
  private async row(ref: string): Promise<Row> {
    const row = await this.prisma.article.findFirst({
      where: { OR: [{ id: ref }, { slug: ref }] },
      include,
    });
    if (!row) throw new NotFoundException('No such article');
    return row;
  }

  async get(ref: string): Promise<AdminArticle> {
    return this.toAdmin(await this.row(ref));
  }

  private async assertCover(coverId?: string | null) {
    if (!coverId) return;
    const media = await this.prisma.media.findUnique({ where: { id: coverId } });
    if (!media || !media.mimeType.startsWith('image/') || media.key.startsWith('private/')) {
      unprocessable('The cover must be a public image uploaded to the media library', 'coverId');
    }
  }

  private when(iso: string | null | undefined): Date | null | undefined {
    if (iso === undefined || iso === null) return iso;
    const date = new Date(iso);
    if (date.getTime() > Date.now() + 5 * 60_000) {
      unprocessable('The date can’t be in the future', 'publishedAt');
    }
    return date;
  }

  async create(input: ArticleInput, actor: Actor): Promise<AdminArticle> {
    await this.assertCover(input.coverId);
    const at = this.when(input.publishedAt);
    try {
      const article = await this.prisma.article.create({
        data: {
          slug: input.slug,
          title: input.title,
          summary: input.summary,
          body: input.body,
          category: input.category,
          tags: input.tags,
          coverId: input.coverId ?? null,
          featured: input.featured,
          status: input.status,
          publishedAt: at ?? (input.status === 'PUBLISHED' ? new Date() : null),
        },
        include,
      });
      await this.audit.record(actor, 'article.create', 'Article', article.id, {
        slug: article.slug,
      });
      if (article.status === 'PUBLISHED') await this.revalidate(article.slug);
      return this.toAdmin(article);
    } catch (error) {
      throw this.slugConflict(error);
    }
  }

  async edit(ref: string, input: ArticleEdit, actor: Actor): Promise<AdminArticle> {
    const before = await this.row(ref);
    if (input.coverId) await this.assertCover(input.coverId);
    const at = this.when(input.publishedAt);
    const publishing = input.status === 'PUBLISHED' && before.status !== 'PUBLISHED';
    try {
      const article = await this.prisma.article.update({
        where: { id: before.id },
        data: {
          slug: input.slug,
          title: input.title,
          summary: input.summary,
          body: input.body,
          category: input.category,
          tags: input.tags,
          coverId: input.coverId,
          featured: input.featured,
          status: input.status,
          publishedAt:
            at !== undefined ? at : publishing && !before.publishedAt ? new Date() : undefined,
        },
        include,
      });
      await this.audit.record(actor, 'article.edit', 'Article', article.id, {
        fields: Object.keys(input),
      });
      if (before.status === 'PUBLISHED' || article.status === 'PUBLISHED') {
        await this.revalidate(before.slug, article.slug);
      }
      return this.toAdmin(article);
    } catch (error) {
      throw this.slugConflict(error);
    }
  }

  async remove(ref: string, actor: Actor): Promise<void> {
    const article = await this.row(ref);
    await this.prisma.article.delete({ where: { id: article.id } });
    await this.audit.record(actor, 'article.delete', 'Article', article.id, {
      slug: article.slug,
    });
    if (article.status === 'PUBLISHED') await this.revalidate(article.slug);
  }

  private slugConflict(error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      try {
        unprocessable('Another article already uses this slug', 'slug');
      } catch (conflict) {
        return conflict;
      }
    }
    return error;
  }

  /** The blog, the article's page and the home timeline all show it. */
  private revalidate(...slugs: string[]) {
    const tags = new Set(['articles', ...slugs.map((slug) => `articles:${slug}`)]);
    return this.jobs.enqueue('web.revalidate', { tags: [...tags] });
  }
}
