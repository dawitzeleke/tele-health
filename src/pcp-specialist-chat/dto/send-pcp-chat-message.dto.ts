import { IsNotEmpty, IsUUID, IsOptional, IsString, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { messageType, fileType } from '@prisma/client';

export class SendPCPChatMessageDto {
  @ApiPropertyOptional({ example: 'Hello, how can I help?' })
  @IsOptional()
  @IsString()
  message?: string;

  @ApiProperty({ enum: messageType, example: messageType.Text })
  @IsNotEmpty()
  @IsEnum(messageType)
  messageType: messageType;

  @ApiPropertyOptional({ enum: fileType })
  @IsOptional()
  @IsEnum(fileType)
  fileType?: fileType;

  @ApiPropertyOptional({ example: 'chat-message-uuid' })
  @IsOptional()
  @IsUUID('4')
  replyToId?: string;
}
