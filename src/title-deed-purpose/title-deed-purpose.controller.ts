// src/title-deed-purpose/title-deed-purpose.controller.ts
import { Controller, Get, Post, Body, Param, Patch, Delete, UseInterceptors, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { TitleDeedPurposeService } from './title-deed-purpose.service';
import { CreateTitleDeedPurposeDto } from './dto/create-title-deed-purpose.dto';
import { UpdateTitleDeedPurposeDto } from './dto/update-title-deed-purpose.dto';
import { PrismaUserInterceptor } from 'src/prisma/prisma-user.interceptor';
import { AuthGuard } from '@nestjs/passport';
import { Permissions } from 'src/auth/permissions.decorator';

@ApiTags('Title Deed Purposes')
@Controller('title-deed-purposes')

@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@UseGuards(AuthGuard('jwt-cookie'))
export class TitleDeedPurposeController {
  constructor(private readonly service: TitleDeedPurposeService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new title deed purpose' })
  @ApiResponse({ status: 201, description: 'Created successfully.' })
   @Permissions('create-title-deed-purpose')
  create(@Body() dto: CreateTitleDeedPurposeDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all title deed purposes' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a title deed purpose by ID' })
  @Permissions('view-title-deed-purpose')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a title deed purpose by ID' })
  @Permissions('update-title-deed-purpose')
  update(@Param('id') id: string, @Body() dto: UpdateTitleDeedPurposeDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a title deed purpose by ID' })
  @Permissions('delete-title-deed-purpose')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
