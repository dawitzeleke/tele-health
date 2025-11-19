import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsString } from 'class-validator';

export class CreateRoleDto {
  @ApiProperty({ example: 'Admin', description: 'Name of the role' })
  @IsString()
  @IsNotEmpty()
  name: string;

   @ApiProperty({ example: ['CREATE_USER', 'DELETE_USER'], description: 'Array of permission names' })
    @IsArray()
    @IsNotEmpty()
    @IsString({ each: true })
    permissions: string[];
}