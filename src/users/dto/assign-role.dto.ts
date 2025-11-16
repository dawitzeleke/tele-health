import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignRoleDto {
  @ApiProperty({ example: 'role-id-123', description: 'ID of the role to assign' })
  @IsString()
  roleId: string;
}
