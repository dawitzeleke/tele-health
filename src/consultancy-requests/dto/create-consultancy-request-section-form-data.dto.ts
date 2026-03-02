import { IsObject, IsNotEmptyObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateConsultancyRequestSectionFormDataDto {
  @ApiProperty()
  @IsNotEmptyObject()
  @IsObject()
  formData: Record<string, any>;
}