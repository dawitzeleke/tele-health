import { Module } from '@nestjs/common';
import { VipRequestsController } from './vip-requests.controller';
import { VipRequestsService } from './vip-requests.service';
import { ObsService } from '../obs/obs.service';

@Module({
  controllers: [VipRequestsController],
  providers: [VipRequestsService, ObsService],
  exports: [VipRequestsService],
})
export class VipRequestsModule {}