import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class UpdateDocumentDto {
  @ApiProperty({ example: 'File A' })
  @IsString()
  @IsNotEmpty()
  name: string;

}
