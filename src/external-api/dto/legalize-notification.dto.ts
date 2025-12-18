import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateLegalizeNotificationDto {
  @ApiProperty({ description: 'Owner name (previous owner)' })
  @IsString()
  ownerName: string;

  @ApiProperty({ description: 'Subcity name' })
  @IsString()
  subcityName: string;

  @ApiProperty({ description: 'Woreda name' })
  @IsString()
  woredaName: string;

  @ApiPropertyOptional({ description: 'Reference number of DAMS folder' })
  @IsString()
  @IsOptional()
  refNo?: string;

  @ApiProperty({ description: 'New title deed number' })
  @IsString()
  newTitleDeedNumber: string;

  @ApiProperty({ description: 'New title deed number' })
  @IsString()
  @IsOptional()
  serialNumber?: string;

  @ApiProperty({ description: 'New document category' })
  @IsString()
  newDocCategory: string;

   @ApiPropertyOptional({ example: 'First point X-axis' })
  @IsOptional()
  firstPointX: number;

  @ApiPropertyOptional({ example: 'First point y-axis' })
  @IsOptional()
  firstPointY: number;

  @ApiProperty({ description: 'Purpose of title deed' })
  @IsString()
  purpose: string;

  @ApiPropertyOptional({ description: 'Other iformations' })
  @IsString()
  @IsOptional()
  otherInfo?: string;
}
