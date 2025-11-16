import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreateFolderDto {
  @ApiProperty({ example: 'Subfolder A' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'owner-folder-id', required: false })
  @IsString()
  ownerFolderId: string;

  @ApiProperty({ example: 'parent-folder-id', required: false })
  @IsOptional()
  @IsString()
  parentId?: string;
}
