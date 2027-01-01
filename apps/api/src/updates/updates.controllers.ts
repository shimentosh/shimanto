import { Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  AdminArticleSchema,
  AdminUpdateSchema,
  ArticleEditSchema,
  ArticleInputSchema,
  ArticleStatusSchema,
  PublicArticleSchema,
  SlugSchema,
  PublicUpdateSchema,
  UpdateEditSchema,
  UpdateInputSchema,
  UpdateStatusSchema,
} from '@shimanto/types';
import { z } from 'zod';
import type { AuthUser } from '../auth/auth.types.js';
import { AdminAuth, CurrentUser } from '../auth/guards.js';
import { ApiZodResponse, ZodBody, ZodPipe, ZodQuery } from '../common/zod.js';
import { ArticlesService } from './articles.service.js';
import { UpdatesService } from './updates.service.js';

const actor = (user: AuthUser) => ({ type: 'user' as const, id: user.id });

@ApiTags('updates')
@Controller('updates')
export class PublicUpdatesController {
  constructor(private readonly updates: UpdatesService) {}

  /** The site's timeline posts: published, pinned first, then newest first. */
  @Get()
  @ApiZodResponse(z.array(PublicUpdateSchema))
  list() {
    return this.updates.publicList();
  }

  /** One thread, for its own page. */
  @Get(':id')
  @ApiZodResponse(PublicUpdateSchema)
  get(@Param('id') id: string) {
    return this.updates.publicGet(id);
  }
}

@ApiTags('admin · updates')
@AdminAuth()
@Controller('admin/updates')
export class AdminUpdatesController {
  constructor(private readonly updates: UpdatesService) {}

  @Get()
  @ApiZodResponse(z.array(AdminUpdateSchema))
  list(
    @ZodQuery(z.object({ status: UpdateStatusSchema.optional() }))
    query: {
      status?: 'DRAFT' | 'PUBLISHED';
    },
  ) {
    return this.updates.list(query);
  }

  @Get(':id')
  @ApiZodResponse(AdminUpdateSchema)
  get(@Param('id') id: string) {
    return this.updates.get(id);
  }

  /** Posts it (published now) unless status is DRAFT; publishedAt can log a past date. */
  @Post()
  @ApiZodResponse(AdminUpdateSchema, 201)
  create(
    @ZodBody(UpdateInputSchema) body: z.output<typeof UpdateInputSchema>,
    @CurrentUser() user: AuthUser,
  ) {
    return this.updates.create(body, actor(user));
  }

  @Patch(':id')
  @ApiZodResponse(AdminUpdateSchema)
  edit(
    @Param('id') id: string,
    @ZodBody(UpdateEditSchema) body: z.output<typeof UpdateEditSchema>,
    @CurrentUser() user: AuthUser,
  ) {
    return this.updates.edit(id, body, actor(user));
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    await this.updates.remove(id, actor(user));
  }
}

const ArticleQuery = z.object({ status: ArticleStatusSchema.optional() });

@ApiTags('articles')
@Controller('articles')
export class PublicArticlesController {
  constructor(private readonly articles: ArticlesService) {}

  /** Published articles, newest first (the blog also has posts in the site's own code). */
  @Get()
  @ApiZodResponse(z.array(PublicArticleSchema))
  list() {
    return this.articles.publicList();
  }

  @Get(':slug')
  @ApiZodResponse(PublicArticleSchema)
  get(@Param('slug', new ZodPipe(SlugSchema)) slug: string) {
    return this.articles.publicGet(slug);
  }
}

@ApiTags('admin · articles')
@AdminAuth()
@Controller('admin/articles')
export class AdminArticlesController {
  constructor(private readonly articles: ArticlesService) {}

  @Get()
  @ApiZodResponse(z.array(AdminArticleSchema))
  list(@ZodQuery(ArticleQuery) query: z.output<typeof ArticleQuery>) {
    return this.articles.list(query);
  }

  /** By id or slug. */
  @Get(':ref')
  @ApiZodResponse(AdminArticleSchema)
  get(@Param('ref') ref: string) {
    return this.articles.get(ref);
  }

  /** Saved as a draft unless status is PUBLISHED. */
  @Post()
  @ApiZodResponse(AdminArticleSchema, 201)
  create(
    @ZodBody(ArticleInputSchema) body: z.output<typeof ArticleInputSchema>,
    @CurrentUser() user: AuthUser,
  ) {
    return this.articles.create(body, actor(user));
  }

  @Patch(':ref')
  @ApiZodResponse(AdminArticleSchema)
  edit(
    @Param('ref') ref: string,
    @ZodBody(ArticleEditSchema) body: z.output<typeof ArticleEditSchema>,
    @CurrentUser() user: AuthUser,
  ) {
    return this.articles.edit(ref, body, actor(user));
  }

  @Delete(':ref')
  @HttpCode(204)
  async remove(@Param('ref') ref: string, @CurrentUser() user: AuthUser) {
    await this.articles.remove(ref, actor(user));
  }
}
