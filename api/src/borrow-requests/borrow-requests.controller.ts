import {
  Body, Controller, Get, Param, ParseEnumPipe, ParseIntPipe, Patch, Post, Query, Req, UseGuards,
} from '@nestjs/common';
import { BorrowStatus, Role } from '@prisma/client';
import { BorrowRequestsService } from './borrow-requests.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

type AuthedRequest = { user: { id: number; email: string; role: string } };

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}

  // Any logged-in user
  @Post()
  create(@Req() req: AuthedRequest, @Body() dto: CreateBorrowRequestDto) {
    return this.service.create(req.user.id, dto);
  }

  // Any logged-in user: their own requests
  @Get('mine')
  findMine(@Req() req: AuthedRequest) {
    return this.service.findMine(req.user.id);
  }

  // Admin: list everything, optionally ?status=PENDING
  @Get()
  @Roles(Role.LIBRARIAN)
  findAll(
    @Query('status', new ParseEnumPipe(BorrowStatus, { optional: true })) status?: BorrowStatus,
  ) {
    return this.service.findAll(status);
  }

  // Admin: approve / reject / mark borrowed / mark returned (fine auto-computed)
  @Patch(':id')
  @Roles(Role.LIBRARIAN)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBorrowRequestDto) {
    return this.service.update(id, dto);
  }
}