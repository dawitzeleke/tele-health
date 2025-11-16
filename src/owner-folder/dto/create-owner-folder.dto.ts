import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsUUID } from 'class-validator';

export class CreateOwnerFolderDto {
  @ApiProperty({ example: 'My Land Title Folder' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'owner-uuid' })
  @IsUUID()
  @IsNotEmpty()
  ownerId: string;

  @ApiProperty({ example: 'document-category-uuid' })
  @IsUUID()
  @IsNotEmpty()
  documentCategoryId: string;

  @ApiProperty({ example: 'woreda-uuid' })
  @IsUUID()
  @IsNotEmpty()
  woredaId: string;

}
