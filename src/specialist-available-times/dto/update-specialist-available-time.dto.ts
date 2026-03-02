import { IsOptional, IsString, IsUUID, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateSpecialistAvailableTimeDto {
  @ApiPropertyOptional({ example: 'user-specialist-uuid' })
  @IsOptional()
  @IsUUID('4')
  specialistId?: string;

  @ApiPropertyOptional({ example: '09:00' })
  @IsOptional()
  @IsString()
  startTime?: string;

  @ApiPropertyOptional({ example: '17:00' })
  @IsOptional()
  @IsString()
  endTime?: string;

  @ApiPropertyOptional({ example: 'Monday' })
  @IsOptional()
  @IsString()
  day?: string;
}