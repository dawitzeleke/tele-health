
import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsString } from 'class-validator';

export class UpdateRoleDto {
  @ApiProperty({ example: 'role-id', description: 'ID of the role to update' })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ example: 'Super Admin', description: 'New name of the role' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: ['CREATE_USER', 'DELETE_USER'], description: 'Array of permission names' })
  @IsArray()
  @IsNotEmpty()
  @IsString({ each: true })
  permissions: string[];
}
