import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateTransferNotificationDto {
  @ApiProperty({ description: 'Transferred from (previous owner)' })
  @IsString()
  transferredFrom: string;

  @ApiProperty({ description: 'Subcity name' })
  @IsString()
  subcityName: string;

  @ApiProperty({ description: 'Woreda name' })
  @IsString()
  woredaName: string;

  @ApiProperty({ description: 'Old title deed number' })
  @IsString()
  oldTitleDeedNum: string;

  @ApiPropertyOptional({ description: 'Reference number of DAMS folder' })
  @IsString()
  @IsOptional()
  refNo?: string;

  @ApiProperty({ description: 'New title deed number' })
  @IsString()
  newTitleDeedNumber: string;

  @ApiProperty({ description: 'Transferred to (new owner name)' })
  @IsString()
  transferredTo: string;

  @ApiProperty({ description: 'Transferred to ID number' })
  @IsString()
  transferredToID: string;

  @ApiProperty({ description: 'Transferred to ID type' })
  @IsString()
  transferredToIDType: string;

  @ApiPropertyOptional({ description: 'Transferred to phone number' })
  @IsString()
  @IsOptional()
  transferredToPhone?: string;

  @ApiPropertyOptional({ description: 'Transferred to email address' })
  @IsString()
  @IsOptional()
  transferredToEmail?: string;

  @ApiPropertyOptional({ description: 'Transferred to address' })
  @IsString()
  @IsOptional()
  transferredToAddress?: string;

  @ApiPropertyOptional({ description: 'Other informations' })
  @IsString()
  @IsOptional()
  otherInfo?: string;


  @ApiPropertyOptional({ description: 'Purpose' })
  @IsString()
  @IsOptional()
  purpose?: string;

  
}
