import { Controller, Delete, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { ReadingListService } from './reading-list.service.js';

type AuthRequest = { user: { id: number } };

@Controller('reading-list')
@UseGuards(JwtAuthGuard)
export class ReadingListController {
  constructor(private readonly readingListService: ReadingListService) {}

  @Get()
  findMine(@Req() req: AuthRequest) {
    return this.readingListService.findMine(req.user.id);
  }

  @Post(':bookId')
  add(@Req() req: AuthRequest, @Param('bookId', ParseIntPipe) bookId: number) {
    return this.readingListService.add(req.user.id, bookId);
  }

  @Delete(':bookId')
  remove(@Req() req: AuthRequest, @Param('bookId', ParseIntPipe) bookId: number) {
    return this.readingListService.remove(req.user.id, bookId);
  }

  @Delete()
  clear(@Req() req: AuthRequest) {
    return this.readingListService.clear(req.user.id);
  }
}
