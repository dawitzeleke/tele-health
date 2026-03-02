import { Module } from '@nestjs/common';
import { SpecialistAvailableTimesService } from './specialist-available-times.service';
import { SpecialistAvailableTimesController } from './specialist-available-times.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [SpecialistAvailableTimesController],
  providers: [SpecialistAvailableTimesService, PrismaService],
  exports: [SpecialistAvailableTimesService],
})
export class SpecialistAvailableTimesModule {}