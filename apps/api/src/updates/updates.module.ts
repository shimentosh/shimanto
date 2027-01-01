import { Module } from '@nestjs/common';
import { MediaModule } from '../media/media.module.js';
import { ArticlesService } from './articles.service.js';
import {
  AdminArticlesController,
  AdminUpdatesController,
  PublicArticlesController,
  PublicUpdatesController,
} from './updates.controllers.js';
import { UpdatesService } from './updates.service.js';

/** The site's timeline: short posts (threads) and the blog articles kept in the database. */
@Module({
  imports: [MediaModule],
  controllers: [
    PublicUpdatesController,
    AdminUpdatesController,
    PublicArticlesController,
    AdminArticlesController,
  ],
  providers: [UpdatesService, ArticlesService],
})
export class UpdatesModule {}
