// src/title-deed-purpose/title-deed-purpose.module.ts
import { Module } from '@nestjs/common';
import { TitleDeedPurposeService } from './title-deed-purpose.service';
import { TitleDeedPurposeController } from './title-deed-purpose.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [TitleDeedPurposeController],
  providers: [TitleDeedPurposeService, PrismaService],
})
export class TitleDeedPurposeModule {}
