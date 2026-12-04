import {
  Controller, Get, Post, Patch, Body, Param, Req,
  ParseIntPipe, UseGuards,
} from '@nestjs/common';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}

  /** Patron creates a request for a book. */
  @Post()
  create(@Req() req: any, @Body() dto: CreateBorrowRequestDto) {
    return this.service.create(req.user.id, dto);
  }

  /** Patron lists their own requests. */
  @Get('mine')
  findMine(@Req() req: any) {
    return this.service.findAllForUser(req.user.id);
  }

  /** Admin: list every request in the system. */
  @Get()
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  findAll() {
    return this.service.findAll();
  }

  /** Admin: view a single request. */
  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  /** Admin: transition a request's status (auto-calculates fine on RETURNED). */
  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.service.updateStatus(id, dto);
  }
}