// src/title-deed-purpose/dto/create-title-deed-purpose.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateTitleDeedPurposeDto {
  @ApiProperty({ example: 'Residential', description: 'Name of the title deed purpose' })
  @IsString()
  @IsNotEmpty()
  name: string;
}

