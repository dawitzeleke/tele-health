import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class HoldVipRequestDto {
  @ApiProperty({ example: 'Waiting for patient test results' })
  @IsNotEmpty()
  @IsString()
  holdingReason: string;
}
