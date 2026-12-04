// reading-list.module.ts
import { Module } from '@nestjs/common';
import { ReadingListService } from './reading-list.service';
import { ReadingListController } from './reading-list.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [ReadingListController],
  providers: [ReadingListService],
  exports: [ReadingListService],
})
export class ReadingListModule {}