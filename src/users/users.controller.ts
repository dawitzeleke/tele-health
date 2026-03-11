import { Controller, Post, Body, Get, Param, Put, Delete, UseGuards, UseInterceptors, Req, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import { RolesGuard } from '../auth/roles.guard';
import { Permissions } from '../auth/permissions.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { PrismaUserInterceptor } from 'src/prisma/prisma-user.interceptor';
import { SearchUserDto } from './dto/searchUser.dto';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('users')
@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@Controller('users')
@UseGuards(AuthGuard('jwt-cookie'), RolesGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({ status: 201, description: 'User created successfully' })
  @Permissions('create-user')
  @Post()
  create(@Body() createUserDto: CreateUserDto, @Req() req) {
    return this.usersService.createUser(createUserDto, req.user.id);
  }

  


  @ApiOperation({ summary: 'Get all users (paginated + searchable)' })
  @ApiResponse({ status: 200, description: 'Return paginated users list' })
  @Permissions('view-user')
  @Get()
  findAllUsers(@Query() query: SearchUserDto) {
    return this.usersService.getUsers(query);
  }




  @ApiOperation({ summary: 'Update a user' })
  @ApiResponse({ status: 201, description: 'User updated successfully' })
  @Permissions('update-user')
  @Put(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.updateUser(id, updateUserDto);
  }

  @ApiOperation({ summary: 'Disable enable a user' })
  @Permissions('enable-disable-user')
  @Put(':id/EnableDisable')
  disableEnable(@Param('id') id: string) {
    return this.usersService.disableEnable(id);
  }


  @ApiOperation({ summary: 'Delete a user' })
  @Permissions('delete-user')
  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.usersService.deleteUser(id);
  }

  @ApiOperation({ summary: 'Assign a role to user' })
  @Permissions('assign-role-user')
  @Put(':id/role')
  assignRole(@Param('id') id: string, @Body() assignRoleDto: AssignRoleDto) {
    return this.usersService.assignRole(id, assignRoleDto.roleId);
  }

  @ApiOperation({ summary: 'Get users by consultancy service ID with available times' })
  @ApiResponse({ status: 200, description: 'Return users assigned to the given consultancy service with their available times' })
  @Permissions('view-user')
  @Get('consultancy-service/:consultancyServiceId')
  getUsersByConsultancyService(@Param('consultancyServiceId') consultancyServiceId: string) {
    return this.usersService.getUsersByConsultancyService(consultancyServiceId);
  }


}
