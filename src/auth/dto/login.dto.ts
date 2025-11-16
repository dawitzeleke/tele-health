import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ description: 'Username of the user', example: 'admin@gmail.com' })
  @IsString()
  username: string;

  @ApiProperty({ description: 'Password of the user', example: '12345678' })
  @IsString()
  @MinLength(6)
  password: string;
}
