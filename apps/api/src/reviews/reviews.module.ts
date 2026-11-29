import { Module } from '@nestjs/common';
import {
  AdminReviewsController,
  CustomerReviewsController,
  PublicReviewsController,
} from './reviews.controllers.js';
import { ReviewsService } from './reviews.service.js';

@Module({
  controllers: [CustomerReviewsController, PublicReviewsController, AdminReviewsController],
  providers: [ReviewsService],
  exports: [ReviewsService],
})
export class ReviewsModule {}
