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
import { InvestigationsService } from './investigations.service';
import { CreateInvestigationDto } from './dto/create-investigation.dto';
import { UpdateInvestigationDto } from './dto/update-investigation.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PrismaUserInterceptor } from '../prisma/prisma-user.interceptor';
import { Permissions } from '../auth/permissions.decorator';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Investigations')
@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@UseGuards(AuthGuard('jwt-cookie'))
@Controller('investigations')
export class InvestigationsController {
  constructor(private readonly service: InvestigationsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new Investigation' })
  @Permissions('create-investigation')
  create(@Body() dto: CreateInvestigationDto, @Req() req) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List all Investigations' })
  @Permissions('view-investigation')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Investigation by ID' })
  @Permissions('view-investigation')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update Investigation' })
  @Permissions('update-investigation')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateInvestigationDto,
    @Req() req,
  ) {
    return this.service.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete Investigation' })
  @Permissions('delete-investigation')
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}