import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumberString, IsEnum } from 'class-validator';
import { OwnerType } from '@prisma/client';

export class SearchOwnerDto {
  @ApiPropertyOptional({ example: 'abebe' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: OwnerType })
  @IsOptional()
  @IsEnum(OwnerType)
  ownerType?: OwnerType;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsNumberString()
  page?: string;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsNumberString()
  limit?: string;
}
