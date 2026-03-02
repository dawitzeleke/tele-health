import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateRegionDto {
  @ApiPropertyOptional({ example: 'Addis Ababa Updated' })
  @IsOptional()
  @IsString()
  name?: string;
}