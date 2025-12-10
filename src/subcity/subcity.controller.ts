import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  UseInterceptors,
} from '@nestjs/common';
import { SubcityService } from './subcity.service';
import { CreateSubcityDto } from './dto/create-subcity.dto';
import { UpdateSubcityDto } from './dto/update-subcity.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaUserInterceptor } from 'src/prisma/prisma-user.interceptor';
import { Permissions } from 'src/auth/permissions.decorator';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Subcity')
@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@UseGuards(AuthGuard('jwt-cookie'))
@Controller('subcity')
export class SubcityController {
  constructor(private readonly service: SubcityService) {}

  @Post()
  @ApiOperation({ summary: 'Create new subcity' })
  @Permissions('create-subcity')
  create(@Body() dto: CreateSubcityDto, @Req() req) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List all subcities' })
  @Permissions('view-subcity')
  findAll( @Req() req) {
    return this.service.findAll(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get subcity by ID' })
  @Permissions('view-subcity')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update subcity' })
  @Permissions('update-subcity')
  update(@Param('id') id: string, @Body() dto: UpdateSubcityDto, @Req() req) {
    return this.service.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete subcity' })
  @Permissions('delete-subcity')
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}
