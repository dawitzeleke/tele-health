import { IsString, IsNotEmpty } from 'class-validator';

export class CallUserDto {
  @IsString()
  @IsNotEmpty()
  callerId: string;

  @IsString()
  @IsNotEmpty()
  calleeId: string;

  @IsString()
  @IsNotEmpty()
  roomId: string;

  @IsString()
  @IsNotEmpty()
  callType: 'video' | 'audio';
}
