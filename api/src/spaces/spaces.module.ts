import { Module } from '@nestjs/common';
import { SpacesController } from './spaces.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [SpacesController],
})
export class SpacesModule {}