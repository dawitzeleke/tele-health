import { IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateHealthcareBranchDto {
  @ApiPropertyOptional({ example: 'Central Hospital Updated' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'region-uuid' })
  @IsOptional()
  @IsUUID('4')
  regionId?: string;
}