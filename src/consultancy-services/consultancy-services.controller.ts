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
import { ConsultancyServicesService } from './consultancy-services.service';
import { CreateConsultancyServiceDto } from './dto/create-consultancy-service.dto';
import { UpdateConsultancyServiceDto } from './dto/update-consultancy-service.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PrismaUserInterceptor } from '../prisma/prisma-user.interceptor';
import { Permissions } from '../auth/permissions.decorator';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Consultancy Services')
@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@UseGuards(AuthGuard('jwt-cookie'))
@Controller('consultancy-services')
export class ConsultancyServicesController {
  constructor(private readonly service: ConsultancyServicesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new Consultancy Service' })
  @Permissions('create-consultancy-service')
  create(@Body() dto: CreateConsultancyServiceDto, @Req() req) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List all Consultancy Services' })
  @Permissions('view-consultancy-service')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Consultancy Service by ID' })
  @Permissions('view-consultancy-service')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update Consultancy Service' })
  @Permissions('update-consultancy-service')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateConsultancyServiceDto,
    @Req() req,
  ) {
    return this.service.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete Consultancy Service' })
  @Permissions('delete-consultancy-service')
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}