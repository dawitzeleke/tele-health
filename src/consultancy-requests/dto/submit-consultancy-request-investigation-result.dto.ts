import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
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

  @ApiProperty({ description: 'Attachments', type: [Object], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Object)
  attachments?: Array<{
    fileType: string;
    file: string;
    comment?: string;
  }>;
}