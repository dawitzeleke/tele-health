import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ToggleChatDto {
  @ApiProperty({ enum: ['gp', 'specialist'], example: 'gp' })
  @IsEnum(['gp', 'specialist'])
  chatType: 'gp' | 'specialist';
}