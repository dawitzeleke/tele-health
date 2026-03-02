import { IsOptional, IsString, IsBoolean, ValidateNested } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { CreateRequestFormOptionDto } from './create-request-form.dto';

export class UpdateRequestFormDto {
  @ApiPropertyOptional({ example: 'Updated Patient Name' })
  @IsOptional()
  @IsString()
  label?: string;

  @ApiPropertyOptional({ example: 'Text | TextArea | Number | Select | Radio | CheckBox | MultiSelect | File' })
  @IsOptional()
  @IsString()
  fieldType?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  status?: boolean;

  @ApiProperty({ type: [CreateRequestFormOptionDto], required: false })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateRequestFormOptionDto)
  options?: CreateRequestFormOptionDto[];
}