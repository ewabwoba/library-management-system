import { Module } from '@nestjs/common';
import { BooksController } from './books.controller.js';
import { BooksService } from './books.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { RolesGuard } from '../auth/roles.guard.js';

@Module({
  imports: [PrismaModule],
  controllers: [BooksController],
  providers: [BooksService, RolesGuard],
})
export class BooksModule {}
