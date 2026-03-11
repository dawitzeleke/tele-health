import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SubmitConsultancyRequestInvestigationResultDto {
  @ApiProperty({ description: 'Result description', required: false })
  @IsString()
  @IsOptional()
  resultDescription?: string;

  @ApiProperty({ description: 'Comment on the result', required: false })
  @IsString()
  @IsOptional()
  comment?: string;
}
