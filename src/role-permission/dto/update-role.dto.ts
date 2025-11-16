
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateRoleDto {
  @ApiProperty({ example: 'role-id', description: 'ID of the role to update' })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ example: 'Super Admin', description: 'New name of the role' })
  @IsString()
  @IsNotEmpty()
  name: string;
}
