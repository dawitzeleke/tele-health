import { IsOptional, IsString, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateRequestFormConfirmationQuestionDto {
  @ApiPropertyOptional({ example: 'Updated confirmation question?' })
  @IsOptional()
  @IsString()
  question?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  status?: boolean;
}