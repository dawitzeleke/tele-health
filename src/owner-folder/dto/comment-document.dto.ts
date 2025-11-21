import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CommentDocumentDto {
  @ApiProperty({ example: 'Comment for document' })
  @IsString()
  comment: string;
}