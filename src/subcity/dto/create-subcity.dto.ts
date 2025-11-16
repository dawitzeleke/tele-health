import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateSubcityDto {
  @ApiProperty({ example: 'Bole' })
  @IsNotEmpty()
  @IsString()
  name: string;

  
}
