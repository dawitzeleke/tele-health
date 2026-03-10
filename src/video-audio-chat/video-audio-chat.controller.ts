import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { VideoAudioChatService } from './video-audio-chat.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

class CreateRoomDto {
  userId1: string;
  userId2: string;
}

class GetRoomStatusDto {
  userId: string;
  roomId: string;
}

@Controller('video-audio-chat')
export class VideoAudioChatController {
  constructor(private readonly videoAudioChatService: VideoAudioChatService) {}

  /**
   * Create a new video/audio chat room between two users
   */
  @Post('room')
  @HttpCode(HttpStatus.OK)
  // @UseGuards(JwtAuthGuard) // Uncomment if authentication is required
  createRoom(@Body() createRoomDto: CreateRoomDto) {
    const { userId1, userId2 } = createRoomDto;
    
    if (!userId1 || !userId2) {
      return {
        success: false,
        message: 'Both userId1 and userId2 are required',
      };
    }

    const roomId = this.videoAudioChatService.createRoomId(userId1, userId2);
    
    return {
      success: true,
      roomId,
      message: 'Room created successfully',
    };
  }

  /**
   * Validate if a user has access to a room
   */
  @Post('room/validate')
  @HttpCode(HttpStatus.OK)
  // @UseGuards(JwtAuthGuard)
  validateRoomAccess(@Body() getRoomStatusDto: GetRoomStatusDto) {
    const { userId, roomId } = getRoomStatusDto;
    
    const hasAccess = this.videoAudioChatService.validateRoomAccess(userId, roomId);
    
    return {
      success: hasAccess,
      roomId,
      userId,
      message: hasAccess ? 'Access granted' : 'Access denied',
    };
  }

  /**
   * Get call configuration based on call type
   */
  @Get('call-config/:callType')
  @HttpCode(HttpStatus.OK)
  // @UseGuards(JwtAuthGuard)
  getCallConfig(@Param('callType') callType: 'video' | 'audio') {
    if (callType !== 'video' && callType !== 'audio') {
      return {
        success: false,
        message: 'Invalid call type. Must be "video" or "audio"',
      };
    }

    const config = this.videoAudioChatService.getCallConfig(callType);
    
    return {
      success: true,
      callType,
      config,
    };
  }

  /**
   * Generate a call session ID
   */
  @Post('call/session')
  @HttpCode(HttpStatus.OK)
  // @UseGuards(JwtAuthGuard)
  generateCallSession(@Body() body: { callerId: string; calleeId: string }) {
    const { callerId, calleeId } = body;
    
    if (!callerId || !calleeId) {
      return {
        success: false,
        message: 'Both callerId and calleeId are required',
      };
    }

    const sessionId = this.videoAudioChatService.generateCallSessionId(callerId, calleeId);
    
    // Log the call initiation
    this.videoAudioChatService.logCallEvent('initiated', {
      callerId,
      calleeId,
      sessionId,
    });
    
    return {
      success: true,
      sessionId,
      callerId,
      calleeId,
    };
  }

  /**
   * Get room details by room ID (returns user IDs in the room)
   */
  @Get('room/:roomId')
  @HttpCode(HttpStatus.OK)
  // @UseGuards(JwtAuthGuard)
  getRoomDetails(@Param('roomId') roomId: string) {
    // Extract user IDs from room ID format: room_userId1_userId2
    const parts = roomId.split('_');
    
    if (parts[0] !== 'room' || parts.length !== 3) {
      return {
        success: false,
        message: 'Invalid room ID format',
      };
    }

    return {
      success: true,
      roomId,
      userIds: [parts[1], parts[2]],
    };
  }
}
