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
import { ConsultancyRequestSectionsService } from './consultancy-request-sections.service';
import { CreateConsultancyRequestSectionDto } from './dto/create-consultancy-request-section.dto';
import { UpdateConsultancyRequestSectionDto } from './dto/update-consultancy-request-section.dto';
import { CreateConsultancyServiceSectionFormDto } from './dto/create-consultancy-service-section-form.dto';
import { UpdateConsultancyServiceSectionFormDto } from './dto/update-consultancy-service-section-form.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PrismaUserInterceptor } from '../prisma/prisma-user.interceptor';
import { Permissions } from '../auth/permissions.decorator';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Consultancy Request Sections')
@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@UseGuards(AuthGuard('jwt-cookie'))
@Controller('consultancy-request-sections')
export class ConsultancyRequestSectionsController {
  constructor(private readonly service: ConsultancyRequestSectionsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new Consultancy Request Section' })
  @Permissions('create-consultancy-request-section')
  create(@Body() dto: CreateConsultancyRequestSectionDto, @Req() req) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List all Consultancy Request Sections' })
  @Permissions('view-consultancy-request-section')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Consultancy Request Section by ID' })
  @Permissions('view-consultancy-request-section')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update Consultancy Request Section' })
  @Permissions('update-consultancy-request-section')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateConsultancyRequestSectionDto,
    @Req() req,
  ) {
    return this.service.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete Consultancy Request Section' })
  @Permissions('delete-consultancy-request-section')
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }

  @Post(':sectionId/service-forms')
  @ApiOperation({ summary: 'Add ConsultancyServiceSectionForm to a section' })
  @Permissions('create-consultancy-service-section-form')
  createServiceSectionForm(
    @Param('sectionId') sectionId: string,
    @Body() dto: CreateConsultancyServiceSectionFormDto,
    @Req() req,
  ) {
    return this.service.createServiceSectionForm(sectionId, dto, req.user.id);
  }

  @Get(':sectionId/service-forms/:consultancyServiceId')
  @ApiOperation({ summary: 'Get forms for section and consultancy service, grouped by confirmation question' })
  @Permissions('view-consultancy-service-section-form')
  getServiceSectionForms(
    @Param('sectionId') sectionId: string,
    @Param('consultancyServiceId') consultancyServiceId: string,
  ) {
    return this.service.getServiceSectionForms(sectionId, consultancyServiceId);
  }

  @Put('service-forms/:id')
  @ApiOperation({ summary: 'Update ConsultancyServiceSectionForm order, status, isRequired' })
  @Permissions('update-consultancy-service-section-form')
  updateServiceSectionForm(
    @Param('id') id: string,
    @Body() dto: UpdateConsultancyServiceSectionFormDto,
  ) {
    return this.service.updateServiceSectionForm(id, dto);
  }

  @Delete('service-forms/:id')
  @ApiOperation({ summary: 'Remove ConsultancyServiceSectionForm' })
  @Permissions('delete-consultancy-service-section-form')
  deleteServiceSectionForm(@Param('id') id: string) {
    return this.service.deleteServiceSectionForm(id);
  }
}