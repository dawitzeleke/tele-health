import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class RejectDto {
  @ApiProperty({ example: 'Optional comment', required: false })
  @IsString()
  comment: string;
}
