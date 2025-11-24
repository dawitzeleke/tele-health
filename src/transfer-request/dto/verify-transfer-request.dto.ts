import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class VerifyRequestDto {


  @ApiPropertyOptional({ example: 'Comment for rejection or approval' })
  @IsString()
  comment: string;
}
