import { Module } from '@nestjs/common';
import { ConsultancyRequestsController } from './consultancy-requests.controller';
import { ConsultancyRequestsService } from './consultancy-requests.service';

@Module({
  controllers: [ConsultancyRequestsController],
  providers: [ConsultancyRequestsService],
  exports: [ConsultancyRequestsService],
})
export class ConsultancyRequestsModule {}