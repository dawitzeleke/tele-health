import { IsNotEmpty, IsString, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRequestFormConfirmationQuestionDto {
  @ApiProperty({ example: 'Do you confirm the information provided?' })
  @IsNotEmpty()
  @IsString()
  question: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  status?: boolean;
}