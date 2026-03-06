import { IsArray, ValidateNested, IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class BulkInvestigationItemDto {
  @ApiProperty({ description: 'ID of the investigation' })
  @IsString()
  @IsNotEmpty()
  investigationId: string;

  @ApiProperty({ description: 'Description of the investigation request' })
  @IsString()
  @IsNotEmpty()
  requestDescription: string;
}

export class BulkCreateInvestigationsDto {
  @ApiProperty({ 
    description: 'Array of investigations to create',
    type: [BulkInvestigationItemDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkInvestigationItemDto)
  investigations: BulkInvestigationItemDto[];
}
