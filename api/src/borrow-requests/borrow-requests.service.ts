import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

const LOAN_DAYS = 14;
const FINE_RATE_PER_DAY = Number(process.env.FINE_RATE_PER_DAY ?? 10);

// Which status changes a librarian may make
const TRANSITIONS: Record<BorrowStatus, BorrowStatus[]> = {
  PENDING: ['APPROVED', 'REJECTED'],
  APPROVED: ['BORROWED', 'REJECTED'],
  BORROWED: ['RETURNED'],
  REJECTED: [],
  RETURNED: [],
};

const include = {
  book: true,
  user: { select: { id: true, email: true, name: true } },
} satisfies Prisma.BorrowRequestInclude;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException(`Book ${dto.bookId} not found`);
    if (!book.available) throw new ConflictException('This book is currently unavailable');

    const open = await this.prisma.borrowRequest.findFirst({
      where: {
        userId,
        bookId: dto.bookId,
        status: { in: ['PENDING', 'APPROVED', 'BORROWED'] },
      },
    });
    if (open) throw new ConflictException('You already have an open request for this book');

    // Create the request and, if the book was on the user's reading list,
    // remove it from the list in the same transaction
    const [request] = await this.prisma.$transaction([
      this.prisma.borrowRequest.create({
        data: { userId, bookId: dto.bookId },
        include,
      }),
      this.prisma.readingListItem.deleteMany({
        where: { userId, bookId: dto.bookId },
      }),
    ]);
    return request;
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include,
      orderBy: { createdAt: 'desc' },
    });
  }

  findAll(status?: BorrowStatus) {
    return this.prisma.borrowRequest.findMany({
      where: status ? { status } : {},
      include,
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: number, dto: UpdateBorrowRequestDto) {
    const existing = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`Borrow request ${id} not found`);

    if (!TRANSITIONS[existing.status].includes(dto.status)) {
      throw new BadRequestException(
        `Cannot change status from ${existing.status} to ${dto.status}`,
      );
    }

    const now = new Date();
    const data: Prisma.BorrowRequestUncheckedUpdateInput = { status: dto.status };

    if (dto.status === 'BORROWED') {
      data.dueDate = dto.dueDate ?? new Date(now.getTime() + LOAN_DAYS * 86_400_000);
    }

    if (dto.status === 'RETURNED') {
      data.returnedAt = now;
      if (existing.dueDate) {
        data.fineAmount = calculateFine(existing.dueDate, now, FINE_RATE_PER_DAY);
      }
    }

    return this.prisma.borrowRequest.update({ where: { id }, data, include });
  }
}