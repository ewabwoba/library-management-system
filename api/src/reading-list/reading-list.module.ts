import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ReadingListController } from './reading-list.controller.js';
import { ReadingListService } from './reading-list.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [ReadingListController],
  providers: [ReadingListService],
})
export class ReadingListModule {}
