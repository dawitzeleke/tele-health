import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID, IsEmpty } from 'class-validator';

export class CreateLegalizingRequestDto {

 
  @ApiProperty({ example: 'owner-folder-uuid' })
  @IsUUID()
  @IsNotEmpty()
  ownerFolderId: string;


  @ApiProperty({ example: 'notification refNo' })
  @IsString()
  notificationRefNo: string;

  @ApiProperty({ example: 'document-category-uuid' })
  @IsUUID()
  @IsNotEmpty()
  documentCategoryId: string;

  @ApiProperty({ example: 'title deed purpose-uuid' })
  @IsUUID()
  @IsNotEmpty()
  titleDeedPurposeId: string;

  
  @ApiPropertyOptional({ example: 'Optional description' })
  @IsString()
  description?: string;

  
}
