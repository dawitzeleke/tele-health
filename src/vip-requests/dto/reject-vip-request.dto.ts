import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RejectVipRequestDto {
  @ApiProperty({ example: 'Patient requested cancellation' })
  @IsNotEmpty()
  @IsString()
  rejectReason: string;
}
