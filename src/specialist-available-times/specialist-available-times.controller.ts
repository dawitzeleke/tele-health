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
import { SpecialistAvailableTimesService } from './specialist-available-times.service';
import { CreateSpecialistAvailableTimeDto } from './dto/create-specialist-available-time.dto';
import { UpdateSpecialistAvailableTimeDto } from './dto/update-specialist-available-time.dto';
import { BulkCreateSpecialistAvailableTimesDto } from './dto/bulk-create-specialist-available-times.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PrismaUserInterceptor } from '../prisma/prisma-user.interceptor';
import { Permissions } from '../auth/permissions.decorator';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Specialist Available Times')
@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@UseGuards(AuthGuard('jwt-cookie'))
@Controller('specialist-available-times')
export class SpecialistAvailableTimesController {
  constructor(private readonly service: SpecialistAvailableTimesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new Specialist Available Time' })
  @Permissions('create-specialist-available-time')
  create(@Body() dto: CreateSpecialistAvailableTimeDto, @Req() req) {
    return this.service.create(dto, req.user.id);
  }

  @Post('bulk')
  @ApiOperation({ summary: 'Bulk create available times for all days - replaces all existing times for the specialist' })
  @Permissions('create-specialist-available-time')
  bulkCreate(@Body() dto: BulkCreateSpecialistAvailableTimesDto, @Req() req) {
    return this.service.bulkCreate(dto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List all Available Times' })
  @Permissions('view-specialist-available-time')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Available Time by ID' })
  @Permissions('view-specialist-available-time')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Get('specialist/:specialistId')
  @ApiOperation({ summary: 'Get Specialist Available Time by ID' })
  @Permissions('view-specialist-available-time')
  findSpecialistAll(@Param('specialistId') specialistId: string) {
    return this.service.findSpecialistAll(specialistId);
  }

  
  @Put(':id')
  @ApiOperation({ summary: 'Update Specialist Available Time' })
  @Permissions('update-specialist-available-time')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateSpecialistAvailableTimeDto,
    @Req() req,
  ) {
    return this.service.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete Specialist Available Time' })
  @Permissions('delete-specialist-available-time')
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}