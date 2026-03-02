import { ApiProperty } from '@nestjs/swagger';

export class CompleteConsultancyRequestDto {
  @ApiProperty({ description: 'Prescription diagnosis', required: false })
  prescriptionDiagnosis?: string;

  @ApiProperty({ description: 'Prescription recommendation', required: false })
  prescriptionRecommendation?: string;

  @ApiProperty({ description: 'Prescription refrerral', required: false })
  prescriptionRefrerral?: string;

  @ApiProperty({ description: 'Prescription drugs', type: [String] })
  prescriptionDrug: string[];
}