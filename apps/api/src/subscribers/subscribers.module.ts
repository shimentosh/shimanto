import { Module } from '@nestjs/common';
import { MediaModule } from '../media/media.module.js';
import { SkillsService } from './skills.service.js';
import {
  AdminSkillsController,
  AdminSubscribersController,
  PublicSkillsController,
  PublicSubscribersController,
} from './subscribers.controllers.js';
import { SubscribersService } from './subscribers.service.js';

/** The free skills library (/skills) and the email list it grows. */
@Module({
  imports: [MediaModule],
  controllers: [
    PublicSubscribersController,
    PublicSkillsController,
    AdminSubscribersController,
    AdminSkillsController,
  ],
  providers: [SubscribersService, SkillsService],
})
export class SubscribersModule {}
