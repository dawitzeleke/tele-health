import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { RolePermissionService } from './role-permission.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UpdateRoleDto } from './dto/update-role.dto';
import { RolesGuard } from 'src/auth/roles.guard';
import { Permissions } from '../auth/permissions.decorator';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Role-Permission')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard('jwt-cookie'), RolesGuard)
@Controller('role-permission')
export class RolePermissionController {
  constructor(private readonly service: RolePermissionService) {}

  @Post('create-role')
  @Permissions('create-role')
  @ApiOperation({ summary: 'Create a new role' })
  async createRole(@Body() dto: CreateRoleDto, @Req() req) {
    return this.service.createRole(dto, req.user.id);
  }

  @Put('update-role')
  @Permissions('update-role')
  @ApiOperation({ summary: 'Update an existing role' })
  async updateRole(@Body() dto: UpdateRoleDto) {
    return this.service.updateRole(dto);
  }

  @Delete('delete-role/:id')
  @Permissions('delete-role')
  @ApiOperation({ summary: 'Delete a role by ID' })
  async deleteRole(@Param('id') id: string) {
    return this.service.deleteRole(id);
  }
 

  @Post('assign-role-permissions')
  @Permissions('assign-role-permission')
  @ApiOperation({ summary: 'Assign permissions to a role' })
  async assignPermissions(@Body() dto: AssignPermissionsDto) {
    return this.service.assignPermissions(dto);
  }

  @Get('roles-with-permissions')
  @Permissions('view-role-permission')
  @ApiOperation({ summary: 'Get all roles with permissions' })
  async getRolesWithPermissions() {
    return this.service.getRolesWithPermissions();
  }

  @Get('permissions')
  @Permissions('view-role-permission')
  @ApiOperation({ summary: 'Get all permissions' })
  async getAllPermissions() {
    return this.service.getAllPermissions();
  }


  @Get('getAllPermissionsByCategory')
  @Permissions('view-role-permission')
  @ApiOperation({ summary: 'Get all permissions' })
  async getAllPermissionsByCategory() {
    return this.service.getAllPermissionsByCategory();
  }

  @Get('getOneRole/:id')
  @Permissions('view-role-permission')
  @ApiOperation({ summary: 'Get one role with ID' })
  async getOne(@Param('id') id: string) {
    return this.service.getOneRole(id);
  }

  
 
}
