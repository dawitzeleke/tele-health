import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class UpdateFolderDto {
  @ApiProperty({ example: 'Subfolder A' })
  @IsString()
  @IsNotEmpty()
  name: string;

}
