import { Module } from '@nestjs/common';
import { PCPSpecialistChatController } from './pcp-specialist-chat.controller';
import { PCPSpecialistChatService } from './pcp-specialist-chat.service';
import { ObsModule } from '../obs/obs.module';

@Module({
  imports: [ObsModule],
  controllers: [PCPSpecialistChatController],
  providers: [PCPSpecialistChatService],
  exports: [PCPSpecialistChatService],
})
export class PCPSpecialistChatModule {}
