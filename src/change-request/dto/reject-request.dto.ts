import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class RejectRequestDto {
  
  @ApiProperty({ example: 'Comment for rejection' })
  @IsString()
  comment: string;
}
