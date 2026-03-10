import { IsString, IsNotEmpty, IsBoolean } from 'class-validator';

export class ToggleMediaDto {
  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsNotEmpty()
  mediaType: 'video' | 'audio';

  @IsBoolean()
  enabled: boolean;

  @IsString()
  @IsNotEmpty()
  roomId: string;
}
