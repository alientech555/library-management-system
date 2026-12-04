import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReadingListService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Merge a guest's localStorage reading list into the authenticated user's account.
   * Uses upsert so duplicate bookIds are silently ignored (thanks to @@unique).
   */
  async merge(userId: number, bookIds: number[]) {
    if (!bookIds.length) return { merged: 0 };

    const ops = bookIds.map((bookId) =>
      this.prisma.readingList.upsert({
        where: { userId_bookId: { userId, bookId } },
        update: {},
        create: { userId, bookId },
      }),
    );

    await this.prisma.$transaction(ops);
    return { merged: bookIds.length };
  }

  async findAllForUser(userId: number) {
    return this.prisma.readingList.findMany({
      where: { userId },
      include: { book: { include: { genre: true } } },
      orderBy: { addedAt: 'desc' },
    });
  }

  async remove(userId: number, bookId: number) {
    return this.prisma.readingList.delete({ where: { userId_bookId: { userId, bookId } } });
  }
}