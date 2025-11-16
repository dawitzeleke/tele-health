import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class VerifyDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  approve: boolean;

  @ApiProperty({ example: 'Optional comment', required: false })
  @IsOptional()
  @IsString()
  comment?: string;
}
