import { Module } from '@nestjs/common';
import { VideoAudioChatGateway } from './video-audio-chat.gateway';
import { VideoAudioChatService } from './video-audio-chat.service';
import { VideoAudioChatController } from './video-audio-chat.controller';

@Module({
  controllers: [VideoAudioChatController],
  providers: [VideoAudioChatGateway, VideoAudioChatService],
  exports: [VideoAudioChatGateway, VideoAudioChatService],
})
export class VideoAudioChatModule {}
