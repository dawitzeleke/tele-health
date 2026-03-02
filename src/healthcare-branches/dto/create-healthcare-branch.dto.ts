import { IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateHealthcareBranchDto {
  @ApiProperty({ example: 'Central Hospital' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: 'region-uuid' })
  @IsNotEmpty()
  @IsUUID('4')
  regionId: string;
}