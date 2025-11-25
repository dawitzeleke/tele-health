import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsUUID, IsEmpty } from 'class-validator';
export class CreateOwnerFolderDto {
  @ApiProperty({ example: '' })
  @IsString()
  @IsNotEmpty()
  serialNum: string;

  @ApiPropertyOptional({ example: 'TitleDeed0001' })
  @IsString()
  @IsOptional()
  titleDeedNum?: string;

  @ApiPropertyOptional({ example: 'Old-TitleDeed0001' })
  @IsString()
  @IsOptional()
  oldTitleDeedNum?: string;

  @ApiPropertyOptional({ example: 'First point X-axis' })
  @IsOptional()
  firstPointX?: number;

  @ApiPropertyOptional({ example: 'First point y-axis' })
  @IsOptional()
  firstPointY?: number;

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
