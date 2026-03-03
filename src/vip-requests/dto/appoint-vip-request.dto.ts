import { IsNotEmpty, IsUUID, IsDateString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AppointVipRequestDto {
  @ApiProperty({ example: 'consultancy-service-uuid' })
  @IsNotEmpty()
  @IsUUID('4')
  consultancyServiceId: string;

  @ApiProperty({ example: 'specialist-user-uuid' })
  @IsNotEmpty()
  @IsUUID('4')
  specialistId: string;

  @ApiProperty({ example: '2025-01-15' })
  @IsNotEmpty()
  @IsDateString()
  date: string;

  @ApiProperty({ example: '2025-01-15T09:00:00Z' })
  @IsNotEmpty()
  @IsDateString()
  startTime: string;

  @ApiProperty({ example: '2025-01-15T09:30:00Z' })
  @IsNotEmpty()
  @IsDateString()
  endTime: string;
}
