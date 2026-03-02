import { IsNotEmpty, IsString, IsOptional, IsBoolean, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRequestFormOptionDto {
  @ApiProperty({ example: 'Option 1' })
  @IsNotEmpty()
  @IsString()
  optionName: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  status?: boolean;
}

export class CreateRequestFormDto {
  @ApiProperty({ example: 'Patient Name' })
  @IsNotEmpty()
  @IsString()
  label: string;

  @ApiProperty({ example: 'Text | TextArea | Number | Select | Radio | CheckBox | MultiSelect | File' })
  @IsNotEmpty()
  @IsString()
  fieldType: string;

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