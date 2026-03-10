import { IsString, IsNotEmpty, IsObject } from 'class-validator';

export class IceCandidateDto {
  @IsObject()
  candidate: RTCIceCandidateInit;

  @IsString()
  @IsNotEmpty()
  targetUserId: string;

  @IsString()
  @IsNotEmpty()
  senderId: string;

  @IsString()
  @IsNotEmpty()
  roomId: string;
}
