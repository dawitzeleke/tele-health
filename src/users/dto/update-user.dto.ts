
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEmail, MinLength, IsUUID, Matches } from 'class-validator';

export class UpdateUserDto  {
  @ApiProperty({ example: 'john.doe' })
    @IsString()
    username: string;
  
    @ApiProperty({ example: 'John Doe' })
    @IsString()
    @Matches(/^[A-Za-z/]+( [A-Za-z/]+)+$/, {
      message: 'name must contain only letters and "/", and must have at least two words',
    })
    name: string;
  
    @ApiProperty({ example: 'john@example.com' })
    @IsEmail()
    email: string;
  
    @ApiPropertyOptional({ example: '0912345678' })
    @IsOptional()
    @Matches(/^(?:\+251|251|0)(9|7|1)\d{8}$/, {
      message: 'phone must be a valid Ethiopian phone number',
    })
    phone?: string;
  
    @ApiProperty({ example: 'UUID : 462f-cce3-hr44-yr44' })
    @IsOptional()
    @IsUUID('4', { message: 'Subcity ID must be a valid UUID' })
    subcityId?: string;
  
    @ApiPropertyOptional({ example: 'role-id-UUID : a54b-8eba-a45c-a54d' })
    @IsOptional()
    @IsUUID('4', { message: 'Role Id must be a valid UUID' })
    roleId?: string;
}
