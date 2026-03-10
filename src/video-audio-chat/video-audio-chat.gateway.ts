import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { VideoAudioChatService } from './video-audio-chat.service';
import { JoinRoomDto } from './dto/join-room.dto';
import { LeaveRoomDto } from './dto/leave-room.dto';
import { CallUserDto } from './dto/call-user.dto';
import { AnswerCallDto } from './dto/answer-call.dto';
import { IceCandidateDto } from './dto/ice-candidate.dto';
import { ToggleMediaDto } from './dto/toggle-media.dto';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: 'video-audio-chat',
})
export class VideoAudioChatGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private userSockets: Map<string, string> = new Map(); // userId -> socketId
  private userRooms: Map<string, string> = new Map(); // socketId -> roomId

  constructor(private readonly videoAudioChatService: VideoAudioChatService) {}

  async handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  async handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    
    // Find and remove user from mappings
    for (const [userId, socketId] of this.userSockets.entries()) {
      if (socketId === client.id) {
        this.userSockets.delete(userId);
        
        // Notify others in the room that user left
        const roomId = this.userRooms.get(client.id);
        if (roomId) {
          client.to(roomId).emit('userLeft', { userId });
          this.userRooms.delete(client.id);
        }
        break;
      }
    }
  }

  @SubscribeMessage('register')
  handleRegister(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string },
  ) {
    this.userSockets.set(data.userId, client.id);
    console.log(`User ${data.userId} registered with socket ${client.id}`);
    return { success: true, userId: data.userId };
  }

  @SubscribeMessage('joinRoom')
  handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: JoinRoomDto,
  ) {
    const { roomId, userId } = data;
    
    client.join(roomId);
    this.userRooms.set(client.id, roomId);
    
    // Notify other users in the room
    client.to(roomId).emit('userJoined', { userId, socketId: client.id });
    
    console.log(`User ${userId} joined room ${roomId}`);
    return { success: true, roomId, userId };
  }

  @SubscribeMessage('leaveRoom')
  handleLeaveRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: LeaveRoomDto,
  ) {
    const { roomId, userId } = data;
    
    client.leave(roomId);
    this.userRooms.delete(client.id);
    
    // Notify other users in the room
    client.to(roomId).emit('userLeft', { userId });
    
    console.log(`User ${userId} left room ${roomId}`);
    return { success: true, roomId, userId };
  }

  @SubscribeMessage('callUser')
  handleCallUser(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: CallUserDto,
  ) {
    const { callerId, calleeId, roomId, callType } = data;
    
    // Find callee's socket
    const calleeSocketId = this.userSockets.get(calleeId);
    
    if (calleeSocketId) {
      this.server.to(calleeSocketId).emit('incomingCall', {
        callerId,
        callerSocketId: client.id,
        roomId,
        callType,
      });
      console.log(`Call initiated from ${callerId} to ${calleeId}`);
      return { success: true, message: 'Call initiated' };
    }
    
    return { success: false, message: 'User not found or offline' };
  }

  @SubscribeMessage('answerCall')
  handleAnswerCall(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: AnswerCallDto,
  ) {
    const { callerId, calleeId, accepted, roomId } = data;
    
    // Find caller's socket
    const callerSocketId = this.userSockets.get(callerId);
    
    if (callerSocketId) {
      this.server.to(callerSocketId).emit('callAnswered', {
        calleeId,
        accepted,
        roomId,
      });
      console.log(`Call ${accepted ? 'accepted' : 'rejected'} by ${calleeId}`);
      return { success: true, accepted };
    }
    
    return { success: false, message: 'Caller not found' };
  }

  @SubscribeMessage('iceCandidate')
  handleIceCandidate(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: IceCandidateDto,
  ) {
    const { candidate, targetUserId, roomId } = data;
    
    // Send to specific user in the room
    const targetSocketId = this.userSockets.get(targetUserId);
    
    if (targetSocketId) {
      this.server.to(targetSocketId).emit('iceCandidate', {
        candidate,
        senderId: data.senderId,
      });
    }
    
    return { success: true };
  }

  @SubscribeMessage('offer')
  handleOffer(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { offer: RTCSessionDescriptionInit; targetUserId: string; roomId: string },
  ) {
    const { offer, targetUserId, roomId } = data;
    const targetSocketId = this.userSockets.get(targetUserId);
    
    if (targetSocketId) {
      this.server.to(targetSocketId).emit('offer', {
        offer,
        senderId: this.getUserIdBySocket(client.id),
        roomId,
      });
    }
    
    return { success: true };
  }

  @SubscribeMessage('answer')
  handleAnswer(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { answer: RTCSessionDescriptionInit; targetUserId: string; roomId: string },
  ) {
    const { answer, targetUserId, roomId } = data;
    const targetSocketId = this.userSockets.get(targetUserId);
    
    if (targetSocketId) {
      this.server.to(targetSocketId).emit('answer', {
        answer,
        senderId: this.getUserIdBySocket(client.id),
        roomId,
      });
    }
    
    return { success: true };
  }

  @SubscribeMessage('toggleMedia')
  handleToggleMedia(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: ToggleMediaDto,
  ) {
    const { userId, mediaType, enabled, roomId } = data;
    
    // Notify other users in the room
    client.to(roomId).emit('mediaToggled', {
      userId,
      mediaType,
      enabled,
    });
    
    return { success: true };
  }

  @SubscribeMessage('endCall')
  handleEndCall(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; userId: string },
  ) {
    const { roomId, userId } = data;
    
    // Notify all users in the room
    client.to(roomId).emit('callEnded', { userId });
    
    console.log(`Call ended in room ${roomId} by user ${userId}`);
    return { success: true };
  }

  @SubscribeMessage('getOnlineUsers')
  handleGetOnlineUsers(@MessageBody() data: { roomId: string }) {
    // Get all sockets in the room
    const room = this.server.sockets.adapter.rooms.get(data.roomId);
    const onlineUsers: string[] = [];
    
    if (room) {
      for (const socketId of room) {
        const userId = this.getUserIdBySocket(socketId);
        if (userId) {
          onlineUsers.push(userId);
        }
      }
    }
    
    return { success: true, onlineUsers };
  }

  private getUserIdBySocket(socketId: string): string | null {
    for (const [userId, sid] of this.userSockets.entries()) {
      if (sid === socketId) {
        return userId;
      }
    }
    return null;
  }
}
