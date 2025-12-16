import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID, IsEmpty } from 'class-validator';

export class CreateLegalizingRequestDto {

 
  @ApiProperty({ example: 'owner-folder-uuid' })
  @IsString()
  @IsNotEmpty()
  ownerFolderId: string;


  @ApiProperty({ example: 'New title deed number' })
  @IsString()
  newTitleDeedNum: string;

  @ApiProperty({ example: 'serial number' })
  @IsString()
  serialNum: string;

  @ApiProperty({ example: 'notification refNo' })
  @IsString()
  notificationRefNo?: string;

  @ApiProperty({ example: 'document-category-uuid' })
  @IsUUID()
  @IsNotEmpty()
  documentCategoryId: string;

  @ApiPropertyOptional({ example: 'First point X-axis' })
  @IsOptional()
  firstPointX: number;

  @ApiPropertyOptional({ example: 'First point y-axis' })
  @IsOptional()
  firstPointY: number;


  @ApiProperty({ example: 'title deed purpose-uuid' })
  @IsUUID()
  @IsNotEmpty()
  titleDeedPurposeId: string;

  
  @ApiPropertyOptional({ example: 'Optional description' })
  @IsString()
  description?: string;

  
}
