import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { RequestType } from '@prisma/client';

export class CreateRequestDetailDto {
  @ApiProperty({ enum: RequestType })
  @IsEnum(RequestType)
  requestType: RequestType; // ADD, UPDATE, DELETE


  @ApiProperty({ example: 'document-uuid' })
  @IsString()
  @IsNotEmpty()
  targetDocumentId: string;


  @ApiProperty({ example: 'Land Title Scan' })
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  document_name: string;

  @ApiProperty({ example: 'folder-uuid', required: false })
  @IsOptional()
  @IsString()
  @IsOptional()
  folderId?: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Optional attachment file',
  })
  file?: any;   // <--- IMPORTANT
}
