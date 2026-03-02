import { Module } from '@nestjs/common';
import { InvestigationsService } from './investigations.service';
import { InvestigationsController } from './investigations.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [InvestigationsController],
  providers: [InvestigationsService, PrismaService],
  exports: [InvestigationsService],
})
export class InvestigationsModule {}