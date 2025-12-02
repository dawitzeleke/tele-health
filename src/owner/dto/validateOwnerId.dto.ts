import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional } from 'class-validator';
import { OwnerIdType } from '@prisma/client';

export class ValidateOwnerId {
  

  @ApiProperty({ enum: OwnerIdType, example: OwnerIdType.FAYDA })
  @IsEnum(OwnerIdType)
  ownerIdType: OwnerIdType;

 

  @ApiPropertyOptional({ example: 'USER-000001223' })
  @IsString()
  id: string;

  @ApiPropertyOptional({ example: '59' })
  @IsOptional()
  @IsString()
  regionCode?: string;

  @ApiPropertyOptional({ example: '23' })
  @IsOptional()
  @IsString()
  licenseGrade?: string;

}
