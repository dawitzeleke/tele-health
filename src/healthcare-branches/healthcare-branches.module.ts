import { Module } from '@nestjs/common';
import { HealthcareBranchesService } from './healthcare-branches.service';
import { HealthcareBranchesController } from './healthcare-branches.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [HealthcareBranchesController],
  providers: [HealthcareBranchesService, PrismaService],
  exports: [HealthcareBranchesService],
})
export class HealthcareBranchesModule {}