import { Controller, Delete, Get, Header, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { ApiProduces, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import {
  AccountAccessSchema,
  AdminSkillSchema,
  AdminSubscriberSchema,
  PublicSkillSchema,
  SkillCategorySchema,
  SkillDownloadSchema,
  SkillInputSchema,
  SkillStatusSchema,
  SkillUpdateSchema,
  SlugSchema,
  SubscribeInputSchema,
  SubscriberAccessSchema,
  SubscriberStatsSchema,
  SubscriberStatusSchema,
  SubscriberTokenInputSchema,
} from '@shimanto/types';
import { z } from 'zod';
import type { AuthUser } from '../auth/auth.types.js';
import { AdminAuth, CurrentCustomerId, CurrentUser, CustomerAuth } from '../auth/guards.js';
import { ApiZodResponse, ZodBody, ZodPipe, ZodQuery } from '../common/zod.js';
import { SkillsService } from './skills.service.js';
import { SubscribersService } from './subscribers.service.js';

/** The email box: a few tries a minute per visitor (SUBSCRIBE_RATE_LIMIT_PER_MINUTE, default 6). */
const SUBSCRIBE_THROTTLE = {
  limit: () => Number(process.env.SUBSCRIBE_RATE_LIMIT_PER_MINUTE ?? 6),
  ttl: 60_000,
};
/** Token checks (link, cookie, download): enough for a person, too few to guess tokens. */
const TOKEN_THROTTLE = { limit: 30, ttl: 60_000 };

const actor = (user: AuthUser) => ({ type: 'user' as const, id: user.id });
const Ok = z.object({ ok: z.literal(true) });

@ApiTags('subscribers')
@Controller('subscribers')
export class PublicSubscribersController {
  constructor(private readonly subscribers: SubscribersService) {}

  /** Join the email list; the asked-for skill (if any) is emailed with a link that confirms it. */
  @Post()
  @Throttle({ default: SUBSCRIBE_THROTTLE })
  @ApiZodResponse(Ok, 201)
  subscribe(@ZodBody(SubscribeInputSchema) body: z.output<typeof SubscribeInputSchema>) {
    return this.subscribers.subscribe(body);
  }

  /** The emailed link: confirms the email and says who it is (the site keeps the token). */
  @Post('access')
  @HttpCode(200)
  @Throttle({ default: TOKEN_THROTTLE })
  @ApiZodResponse(SubscriberAccessSchema)
  access(@ZodBody(SubscriberTokenInputSchema) body: { token: string }) {
    return this.subscribers.redeem(body.token);
  }

  /**
   * Signed in on the site: the library opens for the account's email (the same person as the
   * subscriber with that email). The site keeps the returned token in its cookie.
   */
  @Post('from-account')
  @HttpCode(200)
  @CustomerAuth()
  @Throttle({ default: TOKEN_THROTTLE })
  @ApiZodResponse(AccountAccessSchema)
  fromAccount(@CurrentCustomerId() customerId: string) {
    return this.subscribers.forAccount(customerId);
  }

  @Post('unsubscribe')
  @HttpCode(200)
  @Throttle({ default: TOKEN_THROTTLE })
  @ApiZodResponse(Ok)
  unsubscribe(@ZodBody(SubscriberTokenInputSchema) body: { token: string }) {
    return this.subscribers.unsubscribe(body.token);
  }
}

@ApiTags('skills')
@Controller('skills')
export class PublicSkillsController {
  constructor(private readonly skills: SkillsService) {}

  @Get()
  @ApiZodResponse(z.array(PublicSkillSchema))
  list() {
    return this.skills.publicList();
  }

  @Get(':slug')
  @ApiZodResponse(PublicSkillSchema)
  get(@Param('slug', new ZodPipe(SlugSchema)) slug: string) {
    return this.skills.publicGet(slug);
  }

  /** A confirmed subscriber's download (the site sends the token from its cookie). */
  @Post(':slug/download')
  @HttpCode(200)
  @Throttle({ default: TOKEN_THROTTLE })
  @ApiZodResponse(SkillDownloadSchema)
  download(
    @Param('slug', new ZodPipe(SlugSchema)) slug: string,
    @ZodBody(SubscriberTokenInputSchema) body: { token: string },
  ) {
    return this.skills.download(slug, body.token);
  }
}

const SubscriberFilter = z.object({
  status: SubscriberStatusSchema.optional(),
  q: z.string().max(120).optional(),
});
const SubscriberListQuery = SubscriberFilter.extend({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  cursor: z.string().optional(),
});

@ApiTags('admin · subscribers')
@AdminAuth()
@Controller('admin/subscribers')
export class AdminSubscribersController {
  constructor(private readonly subscribers: SubscribersService) {}

  @Get()
  @ApiZodResponse(
    z.object({
      items: z.array(AdminSubscriberSchema),
      nextCursor: z.string().nullable(),
      total: z.number().int(),
    }),
  )
  list(@ZodQuery(SubscriberListQuery) query: z.output<typeof SubscriberListQuery>) {
    return this.subscribers.list(query);
  }

  @Get('stats')
  @ApiZodResponse(SubscriberStatsSchema)
  stats() {
    return this.subscribers.stats();
  }

  @Get('export.csv')
  @Header('content-type', 'text/csv; charset=utf-8')
  @Header('content-disposition', 'attachment; filename="subscribers.csv"')
  @ApiProduces('text/csv')
  exportCsv(@ZodQuery(SubscriberFilter) query: z.output<typeof SubscriberFilter>) {
    return this.subscribers.exportCsv(query);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    await this.subscribers.remove(id, actor(user));
  }
}

const SkillListQuery = z.object({
  status: SkillStatusSchema.optional(),
  category: SkillCategorySchema.optional(),
  q: z.string().max(120).optional(),
});

@ApiTags('admin · skills')
@AdminAuth()
@Controller('admin/skills')
export class AdminSkillsController {
  constructor(private readonly skills: SkillsService) {}

  @Get()
  @ApiZodResponse(z.array(AdminSkillSchema))
  list(@ZodQuery(SkillListQuery) query: z.output<typeof SkillListQuery>) {
    return this.skills.list(query);
  }

  @Get(':id')
  @ApiZodResponse(AdminSkillSchema)
  get(@Param('id') id: string) {
    return this.skills.get(id);
  }

  @Post()
  @ApiZodResponse(AdminSkillSchema, 201)
  create(
    @ZodBody(SkillInputSchema) body: z.output<typeof SkillInputSchema>,
    @CurrentUser() user: AuthUser,
  ) {
    return this.skills.create(body, actor(user));
  }

  @Patch(':id')
  @ApiZodResponse(AdminSkillSchema)
  update(
    @Param('id') id: string,
    @ZodBody(SkillUpdateSchema) body: z.output<typeof SkillUpdateSchema>,
    @CurrentUser() user: AuthUser,
  ) {
    return this.skills.update(id, body, actor(user));
  }

  @Post(':id/publish')
  @HttpCode(200)
  @ApiZodResponse(AdminSkillSchema)
  publish(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.skills.setStatus(id, 'PUBLISHED', actor(user));
  }

  @Post(':id/unpublish')
  @HttpCode(200)
  @ApiZodResponse(AdminSkillSchema)
  unpublish(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.skills.setStatus(id, 'DRAFT', actor(user));
  }

  @Post(':id/archive')
  @HttpCode(200)
  @ApiZodResponse(AdminSkillSchema)
  archive(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.skills.setStatus(id, 'ARCHIVED', actor(user));
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    await this.skills.remove(id, actor(user));
  }
}
