import { Controller, Delete, Get, HttpCode, Param, Patch, Post, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import {
  AdminReviewInputSchema,
  AdminReviewSchema,
  AdminReviewUpdateSchema,
  CustomerReviewSchema,
  ProductReviewsSchema,
  ReviewInputSchema,
  ReviewStatusSchema,
  SlugSchema,
  pageSchema,
} from '@shimanto/types';
import { z } from 'zod';
import type { AuthUser } from '../auth/auth.types.js';
import { AdminAuth, CurrentCustomerId, CurrentUser, CustomerAuth } from '../auth/guards.js';
import { ApiZodResponse, ZodBody, ZodPipe, ZodQuery } from '../common/zod.js';
import { ReviewsService } from './reviews.service.js';

const ProductIdParam = z.string().min(1).max(40);

/** Customers review products they own, one review each, from the portal. */
@ApiTags('customer · reviews')
@CustomerAuth()
@Controller('account/reviews')
export class CustomerReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Put(':productId')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiZodResponse(CustomerReviewSchema)
  save(
    @CurrentCustomerId() customerId: string,
    @Param('productId', new ZodPipe(ProductIdParam)) productId: string,
    @ZodBody(ReviewInputSchema) body: z.output<typeof ReviewInputSchema>,
  ) {
    return this.reviews.upsert(customerId, productId, body);
  }

  @Delete(':productId')
  @HttpCode(204)
  async remove(
    @CurrentCustomerId() customerId: string,
    @Param('productId', new ZodPipe(ProductIdParam)) productId: string,
  ) {
    await this.reviews.remove(customerId, productId);
  }
}

/** A product's approved reviews, for its pages on the site. */
@ApiTags('products')
@Controller('products')
export class PublicReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Get(':slug/reviews')
  @ApiZodResponse(ProductReviewsSchema)
  list(@Param('slug', new ZodPipe(SlugSchema)) slug: string) {
    return this.reviews.forProduct(slug);
  }
}

const ReviewQuery = z.object({
  status: ReviewStatusSchema.optional(),
  q: z.string().max(120).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  cursor: z.string().optional(),
});

@ApiTags('admin · reviews')
@AdminAuth()
@Controller('admin/reviews')
export class AdminReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Get()
  @ApiZodResponse(pageSchema(AdminReviewSchema))
  list(@ZodQuery(ReviewQuery) query: z.output<typeof ReviewQuery>) {
    return this.reviews.list(query);
  }

  /** Adds a real review someone gave elsewhere (Facebook, WhatsApp…), shown with its source. */
  @Post()
  @ApiZodResponse(AdminReviewSchema, 201)
  add(
    @ZodBody(AdminReviewInputSchema) body: z.output<typeof AdminReviewInputSchema>,
    @CurrentUser() user: AuthUser,
  ) {
    return this.reviews.addReview(body, { type: 'user', id: user.id });
  }

  /** Status for any review; wording, name, source and date only for reviews an admin added. */
  @Patch(':id')
  @ApiZodResponse(AdminReviewSchema)
  update(
    @Param('id') id: string,
    @ZodBody(AdminReviewUpdateSchema) body: z.output<typeof AdminReviewUpdateSchema>,
    @CurrentUser() user: AuthUser,
  ) {
    return this.reviews.update(id, body, { type: 'user', id: user.id });
  }

  /** Deletes a review an admin added; customers' reviews can only be hidden. */
  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    await this.reviews.deleteAdded(id, { type: 'user', id: user.id });
  }
}
