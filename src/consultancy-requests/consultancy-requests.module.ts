import { Module } from '@nestjs/common';
import { ConsultancyRequestsController } from './consultancy-requests.controller';
import { PublicPrescriptionController } from './public-prescription.controller';
import { ConsultancyRequestsService } from './consultancy-requests.service';
import { ObsService } from '../obs/obs.service';
import { NotificationService } from 'src/notification/notification.service';

@Module({
  controllers: [ConsultancyRequestsController, PublicPrescriptionController],
  providers: [ConsultancyRequestsService, ObsService,NotificationService],
  exports: [ConsultancyRequestsService]
})
export class ConsultancyRequestsModule {}