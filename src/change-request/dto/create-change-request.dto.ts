import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsEnum, IsString } from 'class-validator';
import { ChangingOwnerFolderType } from '@prisma/client';
import { TransferType } from '@prisma/client';

export class CreateChangeRequestDto {
  @ApiProperty({ enum: ChangingOwnerFolderType })
  @IsEnum(ChangingOwnerFolderType)
  requestType: ChangingOwnerFolderType;

  @ApiProperty({ example: 'owner-folder-uuid' })
  @IsString()
  @IsNotEmpty()
  ownerFolderId: string;

  @ApiPropertyOptional({ example: 'new-owner-id', description: 'For transfer type only' })
  @IsOptional()
  @IsString()
  transferTo?: string;

  @ApiPropertyOptional({ enum: TransferType })
  @IsOptional()
  @IsEnum(TransferType)
  tranferType?: TransferType;

  @ApiPropertyOptional({ description: 'Optional description of request' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'url to attachment' })
  @IsOptional()
  @IsString()
  attachmentUrl?: string;
}
