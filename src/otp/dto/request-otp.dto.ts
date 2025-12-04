import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class RequestOtpDto {
  @ApiProperty({ example: '+251912345678' })
  @IsString()
  @IsNotEmpty()
  phone: string;
}
