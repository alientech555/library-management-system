import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Request } from 'express';
import { User } from '@prisma/client';

@Controller('users')
export class UsersController {
  /**
   * Stretch: GET /users/profile
   * Uses @Req() to read the authenticated user that JwtStrategy attached.
   */
  @Get('profile')
  @UseGuards(JwtAuthGuard)
  getProfile(@Req() req: Request & { user: User }) {
    const { password, ...safeUser } = req.user;
    return safeUser;
  }
}