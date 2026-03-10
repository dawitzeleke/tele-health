import { IsString, IsNotEmpty, IsBoolean } from 'class-validator';

export class AnswerCallDto {
  @IsString()
  @IsNotEmpty()
  callerId: string;

  @IsString()
  @IsNotEmpty()
  calleeId: string;

  @IsBoolean()
  accepted: boolean;

  @IsString()
  @IsNotEmpty()
  roomId: string;
}
