// api/src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { GenresModule } from './genres/genres.module';
import { BooksModule } from './books/books.module';
import { UsersModule } from './users/users.module';
import { BookingsModule } from './bookings/bookings.module';
import { ReadingListModule } from './reading-list/reading-list.module';
import { BorrowRequestsModule } from './borrow-requests/borrow-requests.module';
import { SpacesModule } from './spaces/spaces.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    GenresModule,
    BooksModule,
    UsersModule,
    BookingsModule,
    ReadingListModule,
    BorrowRequestsModule,
    SpacesModule,
  ],
})
export class AppModule {}

// api/src/app.module.ts
imports: [
  // ...existing
  BookingsModule,
  ReadingListModule,
],