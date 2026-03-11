import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsArray } from 'class-validator';

export class CompleteConsultancyRequestDto {
  @ApiProperty({ description: 'Prescription diagnosis', required: false })
  @IsOptional()
  @IsString()
  prescriptionDiagnosis?: string;

  @ApiProperty({ description: 'Prescription recommendation', required: false })
  @IsOptional()
  @IsString()
  prescriptionRecommendation?: string;

  @ApiProperty({ description: 'Prescription refrerral', required: false })
  @IsOptional()
  @IsString()
  prescriptionRefrerral?: string;

  @ApiProperty({ description: 'Prescription drugs', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  prescriptionDrug?: string[];
}