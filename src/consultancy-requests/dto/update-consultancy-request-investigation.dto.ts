import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateConsultancyRequestInvestigationDto {
  @ApiProperty({ description: 'Description of the investigation request', required: false })
  @IsString()
  @IsOptional()
  requestDescription?: string;
}