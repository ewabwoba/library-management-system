import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ReadingListService {
  constructor(private readonly prisma: PrismaService) {}

  findMine(userId: number) {
    return this.prisma.readingListItem.findMany({
      where: { userId },
      include: { book: { include: { genre: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async add(userId: number, bookId: number) {
    const book = await this.prisma.book.findUnique({ where: { id: bookId }, select: { id: true } });
    if (!book) throw new NotFoundException('Book not found.');

    try {
      return await this.prisma.readingListItem.create({
        data: { userId, bookId },
        include: { book: { include: { genre: true } } },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('This book is already in your reading list.');
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw new NotFoundException('User or book not found.');
      }
      throw error;
    }
  }

  async remove(userId: number, bookId: number) {
    const item = await this.prisma.readingListItem.findUnique({
      where: { userId_bookId: { userId, bookId } },
    });
    if (!item) throw new NotFoundException('Book is not in your reading list.');

    await this.prisma.readingListItem.delete({ where: { userId_bookId: { userId, bookId } } });
    return { message: 'Book removed from your reading list.' };
  }

  async clear(userId: number) {
    const result = await this.prisma.readingListItem.deleteMany({ where: { userId } });
    return { message: 'Reading list cleared.', removed: result.count };
  }
}
