import { IsNotEmpty, IsUUID, IsOptional, IsString, IsArray, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateConsultancyRequestDto {
  @ApiProperty({ example: 'patient-uuid' })
  @IsNotEmpty()
  @IsUUID('4')
  patientId: string;

  @ApiProperty({ example: 'consultancy-service-uuid' })
  @IsNotEmpty()
  @IsUUID('4')
  consultancyServiceId: string;

  
}