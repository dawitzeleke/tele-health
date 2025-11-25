import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsEnum, IsString, IsUUID } from 'class-validator';
import { ChangingOwnerFolderType, TransferType } from '@prisma/client';

export class CreateTranferRequestDto {

 
  @ApiProperty({ example: 'owner-folder-uuid' })
  @IsString()
  @IsNotEmpty()
  ownerFolderId: string;

  @ApiPropertyOptional({ example: 'new-owner-id' })
  @IsUUID()
  transferTo: string;

  @ApiProperty({ enum: TransferType })
  @IsEnum(TransferType)
  transferType: TransferType;

  @ApiPropertyOptional({ example: 'Optional description' })
  @IsOptional()
  @IsString()
  newTitleDeedNum: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'New title deed file',
  })
  newTitleDeed: any;

  @ApiPropertyOptional({ example: 'Optional description' })
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Optional attachment file',
  })
  file?: any;   
}
