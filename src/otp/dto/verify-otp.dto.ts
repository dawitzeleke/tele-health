import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class VerifyOtpDto {
  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: '123456' })
  code: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: '12345678' })
  newPassword: string;
}
