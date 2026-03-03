import { IsNotEmpty, IsUUID, IsDateString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GetAvailableSlotsDto {
  @ApiProperty({ example: '2025-01-15', description: 'Date to check available slots' })
  @IsNotEmpty()
  @IsDateString()
  date: string;

  @ApiProperty({ example: 'specialist-uuid', description: 'Specialist ID', required: false })
  @IsOptional()
  @IsUUID()
  specialistId?: string;
}
