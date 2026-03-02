
import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsString } from 'class-validator';

export class AssignPermissionsDto {
  @ApiProperty({ example: 'role-id', description: 'ID of the role' })
  @IsString()
  @IsNotEmpty()
  roleId: string;

  @ApiProperty({ example: ['create-user', 'delete-user'], description: 'Array of permission names' })
  @IsArray()
  @IsNotEmpty()
  @IsString({ each: true })
  permissions: string[];
}
