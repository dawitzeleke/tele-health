import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ description: 'Phone of the user', example: 'admin@gmail.com' })
  @IsString()
  email: string;

  @ApiProperty({ description: 'Password of the user', example: '12345678' })
  @IsString()
  @MinLength(6)
  password: string;
}

export class AuthChangePasswordDto {
  @ApiProperty({ example: 'OldPassword123!' })
  @IsString()
  currentPassword: string;

  @ApiProperty({ example: 'NewPassword456!' })
  @IsString()
  newPassword: string;
}

