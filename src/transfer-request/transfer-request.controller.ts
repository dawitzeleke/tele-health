import { Controller, Post, Body, Param, Req, UseGuards, Get, UseInterceptors, UploadedFile, Put, Delete, UploadedFiles, Query, HttpStatus, HttpException } from '@nestjs/common';
import { TransferService } from './transfer-request.service';
import { CreateTranferRequestDto } from './dto/create-transfer-request.dto';
import { VerifyRequestDto } from './dto/verify-transfer-request.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes, ApiBody, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Permissions } from '../auth/permissions.decorator';
import { FileFieldsInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { ChangingOwnerFolderType, TransferType } from '@prisma/client';
import { UpdateTranferRequestDto } from './dto/update-transfer-request.dto';

@ApiTags('Transferring Owner Folder')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('transferrring-owner-folder')
export class tranferController {
  constructor(private readonly service: TransferService) {}

  @Get('transfer-request/task')
  @ApiBearerAuth('JWT')
  @Permissions('view-owner-folder')
  @ApiOperation({ summary: 'Get next transfer request task (verify/approve)' })
  getTransferringRequestTask(@Req() req: any) {
    return this.service.getNextTransferVerificationApprovalTask(req.user.id);
  }

  @Get('transfer-request/task-count')
  @ApiBearerAuth('JWT')
  @Permissions('view-owner-folder')
  @ApiOperation({ summary: 'Get count of pending transferring request tasks' })
  getTransferringRequestTaskCount(@Req() req: any) {
    return this.service.getNextTransferVerificationApprovalTaskCount(req.user.id);
  }

  @Get('transfer-request/getAllUncompletedTasksCount')
  @ApiBearerAuth('JWT')
  @Permissions('view-owner-folder')
  @ApiOperation({
    summary:
      'Get all count of uncompleted tasks of transferring request verification and approval',
  })
  getAllUncompletedTransferRequestsCount(@Req() req: any) {
    return this.service.getAllUncompletedTransferRequestsCount(req.user.id);
  }

  @Get('transfer-request/getAllUncompletedTasks')
  @ApiBearerAuth('JWT')
  @Permissions('view-owner-folder')
  @ApiOperation({
    summary:
      'Get all uncompleted tasks of transferring request verification and approval',
  })
  getAllUncompletedTasks(@Req() req: any) {
    return this.service.getAllUncompletedTransferRequests(req.user.id);
  }


  @Get('transfer-requests/details/:id')
  @ApiBearerAuth('JWT')
  @Permissions('view-transfer-request')
  @ApiOperation({ summary: 'Get transfer request details' })
  getOneTransferRequest(@Param('id') id: string) {
    return this.service.getOneTransferRequest(id);
  }


  @Post()
  @ApiBearerAuth('JWT')
  @Permissions('create-change-request')
  @ApiOperation({ summary: 'Create title deed transferring  request' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'titleDeed', maxCount: 1 },
      { name: 'file', maxCount: 1 },
    ])
  )
  @ApiBody({
    schema: {
      type: 'object',
      required: ['ownerFolderId', 'transferType'],
      properties: {
        ownerFolderId: { type: 'string', example: 'owner-folder-uuid' },
        transferTo: { type: 'string', example: 'new-owner-id' },
        transferType: { type: 'string', enum: Object.values(TransferType) },
        newTitleDeedNum: { type: 'string', example: 'Title deed 001' },
        description: { type: 'string', nullable: true },
        titleDeed: { type: 'string', format: 'binary' },
        file: { type: 'string', format: 'binary', nullable: true },
      },
    },
  })
  create(
    @Body() dto: CreateTranferRequestDto,
    @Req() req: any,
    @UploadedFiles()
    files: {
      titleDeed?: Express.Multer.File[];
      file?: Express.Multer.File[];
    },
  ) {
    return this.service.createTransferRequest(
      dto,
      req.user.id,
      files?.titleDeed?.[0],
      files?.file?.[0],
    );
  }


  @Put(':id')
  @ApiBearerAuth('JWT')
  @Permissions('update-change-request')
  @ApiOperation({ summary: 'Update transfer request (only if status is CREATED)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'titleDeed', maxCount: 1 }, // new title deed file (optional)
      { name: 'file', maxCount: 1 }, // attachment (optional)
    ])
  )
  @ApiBody({
    schema: {
      type: 'object',
      required: ['transferType'], // only this required to update
      properties: {
        transferType: { type: 'string', enum: Object.values(TransferType) },
        transferTo: { type: 'string', example: 'new-owner-id' },
        newTitleDeedNum: { type: 'string', example: 'New Title Deed 001' },
        description: { type: 'string', nullable: true },

        // Optional file uploads
        titleDeed: { type: 'string', format: 'binary', nullable: true },
        file: { type: 'string', format: 'binary', nullable: true },
      },
    },
  })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTranferRequestDto,
    @Req() req: any,
    @UploadedFiles()
    files: {
      titleDeed?: Express.Multer.File[];
      file?: Express.Multer.File[];
    },
  ) {
    return this.service.updateTransferRequest(
      id,
      dto,
      req.user.id,
      files?.titleDeed?.[0], // new title deed file
      files?.file?.[0],      // other attachment
    );
  }

  @Post(':requestId/submit')
  @ApiBearerAuth('JWT')
  @Permissions('submit_change_request')
  @ApiOperation({ summary: 'Submit request for verification' })
  submit(@Param('requestId') requestId: string, @Req() req: any) {
    return this.service.submitRequest(requestId, req.user.id);
  }

  @Post(':requestId/verify-subcity')
  @ApiBearerAuth('JWT')
  @Permissions('verify_change_request_subcity')
  @ApiOperation({ summary: 'Verify request by subcity admin' })
  verifySubcity(@Param('requestId') requestId: string, @Body() dto: VerifyRequestDto, @Req() req: any) {
    return this.service.verifyBySubcity(requestId, dto, req.user.id);
  }

  @Post(':requestId/approve-central')
  @ApiBearerAuth('JWT')
  @Permissions('approve_change_request_central')
  @ApiOperation({ summary: 'Approve request by central admin' })
  approveCentral(@Param('requestId') requestId: string, @Body() dto: VerifyRequestDto, @Req() req: any) {
    return this.service.approveByCentral(requestId, dto, req.user.id);
  }

  @Get()
  @ApiBearerAuth('JWT') // <-- method-level for Swagger
  @Permissions('view-transfer-request')
  @ApiOperation({ summary: 'List visible transfer requests (pagination via query)' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  async listTransferRequests(
    @Req() req: any,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    // DEBUG: log user info to ensure JWT and permissions are working
    console.log('Authenticated User:', req.user);

    // Ensure req.user exists
    if (!req.user) {
      throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    }

    // Parse pagination params
    const pageNumber = Number(page) || 1;
    const limitNumber = Number(limit) || 20;

    // Build query object
    const query = { page: pageNumber, limit: limitNumber };

    // Call service
    return this.service.findVisible(
      {
        id: req.user.id,
        permissions: req.user.permissions,
        subcity_id: req.user.subcity_id,
      },
      query,
    );
  }



}
