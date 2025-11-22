import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsEnum, IsString, IsUUID } from 'class-validator';
import { ChangingOwnerFolderType, TransferType } from '@prisma/client';

export class CreateChangeRequestDto {

  @ApiProperty({ enum: ChangingOwnerFolderType })
  @IsEnum(ChangingOwnerFolderType)
  requestType: ChangingOwnerFolderType;

  @ApiProperty({ example: 'owner-folder-uuid' })
  @IsString()
  @IsNotEmpty()
  ownerFolderId: string;

  @ApiPropertyOptional({ example: 'new-owner-id' })
  @IsOptional()
  @IsUUID()
  transferTo?: string;

  @ApiPropertyOptional({ enum: TransferType })
  @IsOptional()
  @IsEnum(TransferType)
  tranferType?: TransferType;

  @ApiPropertyOptional({ example: 'Optional description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Optional attachment file',
  })
  file?: any;   // <--- IMPORTANT
}
