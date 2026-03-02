import { Module } from '@nestjs/common';
import { ConsultancyServicesService } from './consultancy-services.service';
import { ConsultancyServicesController } from './consultancy-services.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [ConsultancyServicesController],
  providers: [ConsultancyServicesService, PrismaService],
  exports: [ConsultancyServicesService],
})
export class ConsultancyServicesModule {}