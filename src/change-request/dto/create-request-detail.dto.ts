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

  @ApiProperty({ example: 'new document version id', required: false })
  @IsOptional()
  @IsString()
  changeToDocumentId?: string;

  @ApiPropertyOptional({ description: 'Comment for reviewers' })
  @IsOptional()
  @IsString()
  reviewComment?: string;
}
