import { IsNotEmpty, IsString, IsUUID, IsArray, ValidateNested, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class AvailableTimeSlotDto {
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

export class BulkCreateSpecialistAvailableTimesDto {
  @ApiProperty({ example: 'user-specialist-uuid' })
  @IsNotEmpty()
  @IsUUID('4')
  specialistId: string;

  @ApiProperty({ type: [AvailableTimeSlotDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AvailableTimeSlotDto)
  availableTimes: AvailableTimeSlotDto[];
}
