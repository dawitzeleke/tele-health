import { Module } from '@nestjs/common';
import { ConsultancyRequestsController } from './consultancy-requests.controller';
import { PublicPrescriptionController } from './public-prescription.controller';
import { ConsultancyRequestsService } from './consultancy-requests.service';

@Module({
  controllers: [ConsultancyRequestsController, PublicPrescriptionController],
  providers: [ConsultancyRequestsService],
  exports: [ConsultancyRequestsService],
})
export class ConsultancyRequestsModule {}