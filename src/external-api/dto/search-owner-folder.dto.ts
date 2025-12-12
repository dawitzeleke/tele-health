import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ExternalOwnerFolderSearchDto {
  @ApiPropertyOptional({ description: 'Filter by subcity name' })
  @IsOptional()
  @IsString()
  subcity?: string;

  @ApiPropertyOptional({ description: 'Filter by woreda name' })
  @IsOptional()
  @IsString()
  woreda?: string;

  @ApiPropertyOptional({
    description:
      'General search: ownerName, ownerTypeId, titleDeedNum, oldTitleDeedNum, refNo, serialNo',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit: number = 20;
}
