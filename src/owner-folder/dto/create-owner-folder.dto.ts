import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TitleDeedPurpose } from '@prisma/client';
import { IsNotEmpty, IsString, IsOptional, IsUUID, IsEmpty, IsEnum } from 'class-validator';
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

  
  @ApiProperty({ enum: TitleDeedPurpose, example: TitleDeedPurpose.RELIGION })
  @IsEnum(TitleDeedPurpose)
  @IsOptional()
  titleDeedPurpose?: TitleDeedPurpose;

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
