import { IsNotEmpty, IsString, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateConsultancyServiceDto {
  @ApiProperty({ example: 'Cardiology Consultation' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: 'Heart related services' })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ example: 'High proficiency required' })
  @IsNotEmpty()
  @IsString()
  proficiency: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  status?: boolean;
}