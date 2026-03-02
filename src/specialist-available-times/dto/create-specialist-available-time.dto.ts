import { IsNotEmpty, IsString, IsUUID, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSpecialistAvailableTimeDto {
  @ApiProperty({ example: 'user-specialist-uuid' })
  @IsNotEmpty()
  @IsUUID('4')
  specialistId: string;

  @ApiProperty({ example: '09:00' })
  @IsNotEmpty()
  @IsString()
  startTime: string;

  @ApiProperty({ example: '17:00' })
  @IsNotEmpty()
  @IsString()
  endTime: string;

  @ApiProperty({ example: 'Monday' })
  @IsNotEmpty()
  @IsString()
  day: string;
}