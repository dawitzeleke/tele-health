import {
  Controller,
  Post,
  Get,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  Req,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ConsultancyRequestsService } from './consultancy-requests.service';
import { CreateConsultancyRequestDto } from './dto/create-consultancy-request.dto';
import { CreateConsultancyRequestSectionFormDataDto } from './dto/create-consultancy-request-section-form-data.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { PrismaUserInterceptor } from '../prisma/prisma-user.interceptor';
import { Permissions } from '../auth/permissions.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CompleteConsultancyRequestDto } from './dto/complete-consultancy-request.dto';
import { CreateConsultancyRequestInvestigationDto } from './dto/create-consultancy-request-investigation.dto';
import { BulkCreateInvestigationsDto } from './dto/bulk-create-investigations.dto';
import { UpdateConsultancyRequestInvestigationDto } from './dto/update-consultancy-request-investigation.dto';
import { SubmitConsultancyRequestInvestigationResultDto } from './dto/submit-consultancy-request-investigation-result.dto';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Consultancy Requests')
@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@UseGuards(AuthGuard('jwt-cookie'), RolesGuard)
@Controller('consultancy-requests')
export class ConsultancyRequestsController {
  constructor(private readonly service: ConsultancyRequestsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new Consultancy Request' })
  @Permissions('create-consultancy-request')
  create(@Body() dto: CreateConsultancyRequestDto, @Req() req) {
    return this.service.create(dto, req.user);
  }

  @Get()
  @ApiOperation({ summary: 'List all Consultancy Requests' })
  @ApiQuery({
    name: 'page',
    type: Number,
    required: false,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    type: Number,
    required: false,
    description: 'Number of items per page',
    example: 10,
  })
  @ApiQuery({
    name: 'search',
    type: String,
    required: false,
    description: 'Search term',
    example: '',
  })
  @Permissions('view-consultancy-request')
  findAll(@Query() query: { page?: string; limit?: string; search?: string }) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '10', 10);
    const search = query.search || '';
    return this.service.findAll({ page, limit, search });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Consultancy Request by ID' })
  @Permissions('view-consultancy-request')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete Consultancy Request' })
  @Permissions('delete-consultancy-request')
  delete(@Param('id') id: string, @Req() req) {
    return this.service.delete(id,req.user);
  }

  @Post(':id/section-form-data/:sectionId')
  @ApiOperation({ summary: 'Create section form data for consultancy request' })
  @Permissions('create-section-form-data-consultancy-request')
  createSectionFormData(
    @Param('id') id: string,
    @Param('sectionId') sectionId: string,
    @Body() dto: CreateConsultancyRequestSectionFormDataDto,
    @Req() req,
  ) {
    return this.service.createSectionFormData(id, sectionId, dto, req.user);
  }

  @Patch(':id/submit')
  @ApiOperation({ summary: 'Submit consultancy request' })
  submit(@Param('id') id: string, @Req() req) {
    return this.service.submitConsultancyRequest(id, req.user);
  }

  @Patch(':id/accept')
  @ApiOperation({ summary: 'Accept consultancy request as specialist' })
  @Permissions('consult_patient')
  accept(@Param('id') id: string, @Req() req) {
    return this.service.acceptConsultancyRequest(id, req.user);
  }

  @Patch(':id/complete')
  @ApiOperation({ summary: 'Complete consultancy request with prescription' })
  @Permissions('consult_patient')
  complete(
    @Param('id') id: string,
    @Body() dto: CompleteConsultancyRequestDto,
    @Req() req,
  ) {
    return this.service.completeConsultancyRequest(id, dto, req.user);
  }

  @Post(':id/investigations')
  @ApiOperation({ summary: 'Create investigation for consultancy request' })
  @Permissions('consult_patient')
  createInvestigation(
    @Param('id') id: string,
    @Body() dto: CreateConsultancyRequestInvestigationDto,
    @Req() req,
  ) {
    return this.service.createInvestigation(id, dto, req.user);
  }

  @Post(':id/investigations/bulk')
  @ApiOperation({ summary: 'Create multiple investigations for consultancy request' })
  @Permissions('consult_patient')
  bulkCreateInvestigations(
    @Param('id') id: string,
    @Body() dto: BulkCreateInvestigationsDto,
    @Req() req,
  ) {
    return this.service.bulkCreateInvestigations(id, dto, req.user);
  }

  @Patch(':id/investigations/:investigationId')
  @ApiOperation({ summary: 'Update investigation for consultancy request' })
  @Permissions('consult_patient')
  updateInvestigation(
    @Param('id') id: string,
    @Param('investigationId') investigationId: string,
    @Body() dto: UpdateConsultancyRequestInvestigationDto,
    @Req() req,
  ) {
    return this.service.updateInvestigation(id, investigationId, dto, req.user);
  }

  @Delete(':id/investigations/:investigationId')
  @ApiOperation({ summary: 'Delete investigation for consultancy request' })
  @Permissions('consult_patient')
  deleteInvestigation(
    @Param('id') id: string,
    @Param('investigationId') investigationId: string,
    @Req() req,
  ) {
    return this.service.deleteInvestigation(id, investigationId, req.user);
  }

  @Patch(':id/investigations/:investigationId/submit-result')
  @ApiOperation({ summary: 'Submit result for investigation' })
  @Permissions('consult_patient')
  submitInvestigationResult(
    @Param('id') id: string,
    @Param('investigationId') investigationId: string,
    @Body() dto: SubmitConsultancyRequestInvestigationResultDto,
    @Req() req,
  ) {
    return this.service.submitInvestigationResult(id, investigationId, dto, req.user);
  }

  @Patch(':id/generate-lab-barcode')
  @ApiOperation({ summary: 'Generate lab barcode for consultancy request' })
  @Permissions('create-consultancy-request')
  generateLabBarCode(@Param('id') id: string, @Req() req) {
    return this.service.generateLabBarCode(id, req.user);
  }

  @Patch(':id/generate-prescription-barcode')
  @ApiOperation({ summary: 'Generate prescription barcode for completed consultancy request' })
  @Permissions('create-consultancy-request')
  generatePrescriptionBarCode(@Param('id') id: string, @Req() req) {
    return this.service.generatePrescriptionBarCode(id, req.user);
  }

  @Get('investigations/list')
  @ApiOperation({ summary: 'List consultancy requests with investigations for current user' })
  @ApiQuery({
    name: 'page',
    type: Number,
    required: false,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    type: Number,
    required: false,
    description: 'Number of items per page',
    example: 10,
  })
  @ApiQuery({
    name: 'search',
    type: String,
    required: false,
    description: 'Search term',
    example: '',
  })
  @ApiQuery({
    name: 'status',
    type: String,
    required: false,
    description: 'Filter by investigation status: NEW, ONPROGRESS, DRAFT, RESULT-SUBMITTED',
    example: 'NEW',
  })
  @Permissions('view-consultancy-request')
  findAllWithInvestigations(
    @Query() query: { page?: string; limit?: string; search?: string; status?: string },
    @Req() req,
  ) {
    const page = query.page ? parseInt(query.page, 10) : undefined;
    const limit = query.limit ? parseInt(query.limit, 10) : undefined;
    return this.service.findAllWithInvestigationsForSpecificUser(
      { page, limit, search: query.search, status: query.status },
      req.user,
    );
  }



  @Get('investigations/list/general')
  @ApiOperation({ summary: 'List all consultancy requests with investigations' })
  @ApiQuery({
    name: 'page',
    type: Number,
    required: false,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    type: Number,
    required: false,
    description: 'Number of items per page',
    example: 10,
  })
  @ApiQuery({
    name: 'search',
    type: String,
    required: false,
    description: 'Search term',
    example: '',
  })
  @ApiQuery({
    name: 'status',
    type: String,
    required: false,
    description: 'Filter by investigation status: NEW, ONPROGRESS, DRAFT, RESULT-SUBMITTED',
    example: 'NEW',
  })
  @Permissions('view-consultancy-request')
  findAllWithInvestigationsGeneral(
    @Query() query: { page?: string; limit?: string; search?: string; status?: string },
    @Req() req,
  ) {
    const page = query.page ? parseInt(query.page, 10) : undefined;
    const limit = query.limit ? parseInt(query.limit, 10) : undefined;
    return this.service.findAllWithInvestigationsGeneral(
      { page, limit, search: query.search, status: query.status },
      req.user,
    );
  }


  
}