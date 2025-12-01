import { Controller, Post, Get, Put, Delete, Body, Param, Query, UseGuards, Req, UseInterceptors } from '@nestjs/common';
import { OwnerService } from './owner.service';
import { CreateOwnerDto } from './dto/create-owner.dto';
import { UpdateOwnerDto } from './dto/update-owner.dto';
import { SearchOwnerDto } from './dto/search-owner.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaUserInterceptor } from 'src/prisma/prisma-user.interceptor';
import { Permissions } from 'src/auth/permissions.decorator';
import { OwnerIdType } from '@prisma/client';
import { ValidateOwnerId } from './dto/validateOwnerId.dto';

@ApiTags('Owner')
@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@UseGuards(JwtAuthGuard)
@Controller('owner')
export class OwnerController {
  constructor(private readonly service: OwnerService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new owner' })
  @Permissions('create-owner')
  create(@Body() dto: CreateOwnerDto, @Req() req: any) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get owners (search + pagination)' })
  @Permissions('view-owner')
  findAll(@Query() query: SearchOwnerDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get owner by ID' })
  @Permissions('view-owner')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update owner' })
  @Permissions('update-owner')
  update(@Param('id') id: string, @Body() dto: CreateOwnerDto, @Req() req: any) {
    return this.service.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete owner' })
  @Permissions('delete-owner')
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }

  @ApiOperation({ summary: 'Assign a role to user' })
  @Permissions('create-owner')
  @Get('/validateOwnerId')
  validateOwnerId(@Body() ValidateOwnerId: ValidateOwnerId) {
    return this.service.getOwnerDetailByIdType(ValidateOwnerId);
  }
}
