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
  UploadedFiles,
} from '@nestjs/common';
import { ConsultancyRequestsService } from './consultancy-requests.service';
import { ObsService } from '../obs/obs.service';
import { CreateConsultancyRequestDto } from './dto/create-consultancy-request.dto';
import { CreateConsultancyRequestSectionFormDataDto } from './dto/create-consultancy-request-section-form-data.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery, ApiConsumes, ApiParam, ApiBody, ApiResponse } from '@nestjs/swagger';
import { PrismaUserInterceptor } from '../prisma/prisma-user.interceptor';
import { Permissions } from '../auth/permissions.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CompleteConsultancyRequestDto } from './dto/complete-consultancy-request.dto';
import { CreateConsultancyRequestInvestigationDto } from './dto/create-consultancy-request-investigation.dto';
import { BulkCreateInvestigationsDto } from './dto/bulk-create-investigations.dto';
import { UpdateConsultancyRequestInvestigationDto } from './dto/update-consultancy-request-investigation.dto';
import { SubmitConsultancyRequestInvestigationResultDto } from './dto/submit-consultancy-request-investigation-result.dto';
import { AuthGuard } from '@nestjs/passport';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

@ApiTags('Consultancy Requests')
@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@UseGuards(AuthGuard('jwt-cookie'), RolesGuard)
@Controller('consultancy-requests')
export class ConsultancyRequestsController {
  constructor(
    private readonly service: ConsultancyRequestsService,
    private readonly obsService: ObsService,
  ) {}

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
  @ApiQuery({
    name: 'status',
    type: String,
    required: false,
    description: 'Filter by status: Created, Submitted, Assigned, LabRequested, LabResultSubmitted Completed',
    example: 'Created',
  })
  @Permissions('view-consultancy-request')
  findAll(@Query() query: { page?: string; limit?: string; search?: string; status?: string }, @Req() req) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '10', 10);
    const search = query.search || '';
    const status = query.status;
    return this.service.findAll({ page, limit, search, status }, req.user);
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
  @ApiOperation({ 
    summary: 'Create section form data for consultancy request',
    description: `
      Create or update form data for a specific section of a consultancy request.
      
      This endpoint supports dynamic forms based on system configuration.
      The form fields and their types are defined in the consultancy service section forms.
      
      **Two ways to handle File fields:**
      
      **Option 1 - Direct file upload (recommended):**
      Upload files as multipart/form-data using the field ID as the field name.
      For example, if you have a file field with fieldId='8', send a file with field name '8'.
      
      **Option 2 - Base64 encoded (legacy):**
      First upload the file using POST /:id/section-form-data/:sectionId/file
      Then use the returned storageKey in the formData for the field with fieldType='File'
      
      **Field types and values (based on dynamic configuration):**
      - Text, TextArea, Select, Radio: string
      - Number: number  
      - CheckBox: boolean
      - MultiSelect: string[] (array of selected options)
      - File: string (storage key from file upload endpoint) OR send as multipart file
    `
  })
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiParam({ name: 'id', description: 'Consultancy request ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiParam({ name: 'sectionId', description: 'Section ID', example: '123e4567-e89b-12d3-a456-426614174001' })
  @ApiBody({
    description: 'Form data object with field IDs as keys. Value type depends on fieldType in system configuration. For File fields, you can either send the file directly as multipart or use base64 encoded content.',
    schema: {
      type: 'object',
      properties: {
        formData: {
          type: 'object',
          description: 'JSON string or object containing form field values',
          example: {
            '4b241ecf-9477-4ef7-b7e0-0b94d350e5f5': 'John Doe',
            '3a241ecf-9477-4ef7-b7e0-0b94d350e5f5': 'This is a description',
            '1d241ecf-9477-4ef7-b7e0-0b94d350e5f5': 25,
            '2a241ecf-9477-4ef7-b7e0-0b94d350e5f5': 'Option 1',
            'd1241ecf-9477-4ef7-b7e0-0b94d350e5f5': 'Yes',
            'a2241ecf-9477-4ef7-b7e0-0b94d350e5f5': true,
            '4c241ecf-9477-4ef7-b7e0-0b94d350e5f5': ['Option 1', 'Option 2']
          }
        }
      }
    },
    examples: {
      json: {
        summary: 'JSON request example (without files)',
        value: {
          formData: {
            '1': 'John Doe',
            '2': 'This is a description',
            '3': 25,
            '4': 'Option 1',
            '5': 'Yes',
            '6': true,
            '7': ['Option 1', 'Option 2']
          }
        }
      }
    }
  })
  @ApiResponse({ status: 200, description: 'Form data created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request - validation error or invalid field type' })
  @ApiResponse({ status: 404, description: 'Consultancy request or section not found' })
  @Permissions('create-consultancy-request')
  @UseInterceptors(FileFieldsInterceptor(
    [],
    {
      storage: memoryStorage(),
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
      },
    }
  ))
  createSectionFormData(
    @Param('id') id: string,
    @Param('sectionId') sectionId: string,
    @Body() dto: CreateConsultancyRequestSectionFormDataDto,
    @UploadedFiles() files: Record<string, Express.Multer.File[]>,
    @Req() req,
  ) {
    return this.service.createSectionFormData(id, sectionId, dto, files, req.user);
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
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Investigation result data with attachments',
    required: false,
    schema: {
      type: 'object',
      properties: {
        resultDescription: {
          type: 'string',
          description: 'Result description',
        },
        comment: {
          type: 'string',
          description: 'Comment on the result',
        },
        attachments: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          description: 'Attachment files (max 10)',
        },
      },
    },
  })
  @UseInterceptors(FileFieldsInterceptor(
    [
      { name: 'attachments', maxCount: 10 }
    ],
    { storage: memoryStorage() }
  ))
  @Permissions('create-consultancy-request')
  submitInvestigationResult(
    @Param('id') id: string,
    @Param('investigationId') investigationId: string,
    @Body() dto: SubmitConsultancyRequestInvestigationResultDto,
    @UploadedFiles() files: Record<string, Express.Multer.File[]>,
    @Req() req,
  ) {
    const attachments = files?.attachments || [];
    return this.service.submitInvestigationResult(id, investigationId, dto, attachments, req.user);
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

  @Get('presigned-url/generate')
  @ApiOperation({ summary: 'Get presigned URL for file (public)' })
  @ApiQuery({
    name: 'url',
    type: String,
    required: true,
    description: 'The storage key or URL to get presigned URL for',
  })
  @ApiResponse({ status: 200, description: 'Presigned URL returned successfully' })
  @ApiResponse({ status: 400, description: 'Invalid URL parameter' })
  @UseGuards()
  async getPresignedUrl(
    @Query('url') url: string,
  ) {
    const presignedUrl = await this.obsService.getObjectUrl(url);
    return { presignedUrl };
  }

}