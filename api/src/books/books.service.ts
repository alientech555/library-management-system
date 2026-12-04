import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBookDto) {
    try {
      return await this.prisma.book.create({
        data: dto,
        include: { genre: true },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === 'P2002') throw new ConflictException(`Book with ISBN "${dto.isbn}" already exists`);
        if (err.code === 'P2003') throw new NotFoundException(`Genre #${dto.genreId} not found`);
      }
      throw err;
    }
  }

  /**
   * findAll
   * Builds a dynamic Prisma `where` clause from optional query params:
   *   - genreId  → exact match
   *   - search   → case-insensitive match on title OR author
   *   - page/limit → offset-based pagination via skip/take
   */
  async findAll(query: {
    genreId?: number;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page  = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 10));
    const skip  = (page - 1) * limit;

    const where: Prisma.BookWhereInput = {};

    if (query.genreId) where.genreId = query.genreId;

    if (query.search?.trim()) {
      where.OR = [
        { title:  { contains: query.search, mode: 'insensitive' } },
        { author: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.book.findMany({
        where,
        include: { genre: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true, reviews: { include: { user: true } } },
    });
    if (!book) throw new NotFoundException(`Book #${id} not found`);
    return book;
  }

  async update(id: number, dto: UpdateBookDto) {
    try {
      return await this.prisma.book.update({
        where: { id },
        data: dto,
        include: { genre: true },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === 'P2025') throw new NotFoundException(`Book #${id} not found`);
        if (err.code === 'P2002') throw new ConflictException(`ISBN "${dto.isbn}" is already in use`);
        if (err.code === 'P2003') throw new NotFoundException(`Genre #${dto.genreId} not found`);
      }
      throw err;
    }
  }

  async remove(id: number) {
    try {
      return await this.prisma.book.delete({ where: { id } });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        throw new NotFoundException(`Book #${id} not found`);
      }
      throw err;
    }
  }
}