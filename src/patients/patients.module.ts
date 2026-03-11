import { Module } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { PatientsController } from './patients.controller';
import { PrismaService } from '../prisma/prisma.service';
import { ObsService } from '../obs/obs.service';

@Module({
  controllers: [PatientsController],
  providers: [PatientsService, PrismaService, ObsService],
  exports: [PatientsService],
})
export class PatientsModule {}