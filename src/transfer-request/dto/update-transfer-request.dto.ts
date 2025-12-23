import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsEnum, IsString, IsUUID, IsNotEmpty } from 'class-validator';
import { TransferType } from '@prisma/client';

export class UpdateTranferRequestDto {

  @ApiPropertyOptional({ example: 'new-owner-id' })
  @IsOptional()
  @IsUUID()
  transferTo?: string;

  @ApiPropertyOptional({ enum: TransferType })
  @IsOptional()
  @IsEnum(TransferType)
  transferType?: TransferType;

  @ApiPropertyOptional({ example: 'New Title Deed 001' })
  @IsOptional()
  @IsString()
  newTitleDeedNum?: string;

  @ApiProperty({ example: 'notification refNo' })
  @IsString()
  notificationRefNo: string;

  @ApiPropertyOptional({ example: 'Optional description' })
  @IsOptional()
  @IsString()
  description?: string;

  
    @ApiProperty({ example: 'title deed purpose-uuid' })
    @IsUUID()
    @IsNotEmpty()
    titleDeedPurposeId: string;
}
