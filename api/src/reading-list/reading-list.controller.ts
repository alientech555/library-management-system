import { Controller, Post, Get, Delete, Body, Param, ParseIntPipe, UseGuards, Req } from '@nestjs/common';
import { ReadingListService } from './reading-list.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('reading-list')
@UseGuards(JwtAuthGuard)
export class ReadingListController {
  constructor(private readonly service: ReadingListService) {}

  @Post('merge')
  merge(@Req() req: any, @Body() body: { bookIds: number[] }) {
    return this.service.merge(req.user.id, body.bookIds ?? []);
  }

  @Get()
  findAll(@Req() req: any) {
    return this.service.findAllForUser(req.user.id);
  }

  @Delete(':bookId')
  remove(@Req() req: any, @Param('bookId', ParseIntPipe) bookId: number) {
    return this.service.remove(req.user.id, bookId);
  }
}