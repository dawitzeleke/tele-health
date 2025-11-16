import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreateDocumentDto {
  @ApiProperty({ example: 'Land Title Scan' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'owner-folder-uuid' })
  @IsString()
  @IsNotEmpty()
  ownerFolderId: string;

  @ApiProperty({ example: 'folder-uuid', required: false })
  @IsOptional()
  @IsString()
  folderId?: string;
}
