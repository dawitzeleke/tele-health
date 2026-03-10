import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class VideoAudioChatService {
  private readonly logger = new Logger(VideoAudioChatService.name);

  /**
   * Creates a unique room ID based on user IDs
   * @param userId1 - First user ID
   * @param userId2 - Second user ID
   * @returns A unique room ID
   */
  createRoomId(userId1: string, userId2: string): string {
    // Sort user IDs to ensure consistent room ID regardless of order
    const sortedIds = [userId1, userId2].sort();
    return `room_${sortedIds[0]}_${sortedIds[1]}`;
  }

  /**
   * Validates if a user can join a room
   * @param userId - User ID attempting to join
   * @param roomId - Room ID to join
   * @returns Validation result
   */
  validateRoomAccess(userId: string, roomId: string): boolean {
    // Extract user IDs from room ID format: room_userId1_userId2
    const parts = roomId.split('_');
    if (parts[0] !== 'room' || parts.length !== 3) {
      return false;
    }

    // Check if user is part of this room
    return parts.includes(userId);
  }

  /**
   * Generates a call session ID
   * @param callerId - ID of the caller
   * @param calleeId - ID of the callee
   * @returns Unique session ID
   */
  generateCallSessionId(callerId: string, calleeId: string): string {
    const timestamp = Date.now();
    return `call_${callerId}_${calleeId}_${timestamp}`;
  }

  /**
   * Get call type based on user preference or default
   * @param callType - 'video' or 'audio'
   * @returns Call type configuration
   */
  getCallConfig(callType: 'video' | 'audio'): {
    video: boolean;
    audio: boolean;
  } {
    return {
      video: callType === 'video',
      audio: true, // Always enable audio for calls
    };
  }

  /**
   * Log call event for debugging/audit purposes
   * @param event - Call event type
   * @param data - Event data
   */
  logCallEvent(
    event: 'initiated' | 'answered' | 'rejected' | 'ended',
    data: {
      callerId?: string;
      calleeId?: string;
      roomId?: string;
      callType?: string;
      sessionId?: string;
    },
  ): void {
    this.logger.log(`Call ${event}: ${JSON.stringify(data)}`);
  }
}
