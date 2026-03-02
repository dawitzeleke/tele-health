import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { HealthcareBranchesService } from './healthcare-branches.service';
import { CreateHealthcareBranchDto } from './dto/create-healthcare-branch.dto';
import { UpdateHealthcareBranchDto } from './dto/update-healthcare-branch.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PrismaUserInterceptor } from '../prisma/prisma-user.interceptor';
import { Permissions } from '../auth/permissions.decorator';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Healthcare Branches')
@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@UseGuards(AuthGuard('jwt-cookie'))
@Controller('healthcare-branches')
export class HealthcareBranchesController {
  constructor(private readonly service: HealthcareBranchesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new Healthcare Branch' })
  @Permissions('create-healthcare-branch')
  create(@Body() dto: CreateHealthcareBranchDto, @Req() req) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List all Healthcare Branches' })
  @Permissions('view-healthcare-branch')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Healthcare Branch by ID' })
  @Permissions('view-healthcare-branch')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update Healthcare Branch' })
  @Permissions('update-healthcare-branch')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateHealthcareBranchDto,
    @Req() req,
  ) {
    return this.service.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete Healthcare Branch' })
  @Permissions('delete-healthcare-branch')
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}