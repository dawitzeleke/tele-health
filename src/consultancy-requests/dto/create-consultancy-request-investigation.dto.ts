import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateConsultancyRequestInvestigationDto {
  @ApiProperty({ description: 'ID of the investigation' })
  @IsString()
  @IsNotEmpty()
  investigationId: string;

  @ApiProperty({ description: 'Description of the investigation request' })
  @IsString()
  @IsNotEmpty()
  requestDescription: string;
}