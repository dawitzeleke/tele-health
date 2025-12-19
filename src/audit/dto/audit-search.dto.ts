import { IsOptional, IsString, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import {   ApiPropertyOptional } from '@nestjs/swagger';

export class AuditSearchDto {
  @ApiPropertyOptional({ example: 'user, document, ' })
  @IsOptional()
  @IsString()
  modelName?: string;

  @ApiPropertyOptional({ example: 'UUID :32e2-ea25-32c1-ca41  ' })
  @IsOptional()
  @IsString()
  recordId?: string;

  @ApiPropertyOptional({ example: 'create , update or delete ' })
  @IsOptional()
  @IsString()
  action?: string;

  @ApiPropertyOptional({ example: 'UUID :32e2-ea25-32c1-ca41  ' })
  @IsOptional()
  @IsString()
  createdBy?: string;

  @ApiPropertyOptional({ example: '2025-05-05 ' })
  @IsOptional()
  @IsString()
  fromDate?: string;

  @ApiPropertyOptional({ example: '2025-05-10 ' })
  @IsOptional()
  @IsString()
  toDate?: string;

  @ApiPropertyOptional({ example: "1" })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page:number = 1;

  @ApiPropertyOptional({ example: "10" })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit:number = 10;
  
}
