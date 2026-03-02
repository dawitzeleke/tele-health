import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRegionDto {
  @ApiProperty({ example: 'Addis Ababa' })
  @IsNotEmpty()
  @IsString()
  name: string;
}