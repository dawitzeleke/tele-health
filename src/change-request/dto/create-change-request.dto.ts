import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsEnum, IsString, IsUUID } from 'class-validator';
import { ChangingOwnerFolderType, TransferType } from '@prisma/client';

export class CreateChangeRequestDto {


  @ApiProperty({ example: 'owner-folder-uuid' })
  @IsString()
  @IsNotEmpty()
  ownerFolderId: string;


  @ApiProperty({ example: 'encoder-uuid' })
  @IsString()
  @IsNotEmpty()
  assignedTo: string;


  @ApiPropertyOptional({ example: 'Raised issue ref number' })
  @IsOptional()
  @IsString()
  raisedIssueRefNo?: string;

  @ApiPropertyOptional({ example: 'Optional description' })
  @IsOptional()
  @IsString()
  description?: string;

  
}
