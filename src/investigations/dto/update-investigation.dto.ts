import { IsOptional, IsString, IsUUID, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateInvestigationDto {
  @ApiPropertyOptional({ example: 'Updated Blood Test' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'parent-uuid' })
  @IsOptional()
  @IsUUID('4')
  parentInvestigationId?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isLastForm?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  status?: boolean;
}