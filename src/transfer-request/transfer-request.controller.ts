import { Controller, Post, Body, Param, Req, UseGuards, Get, UseInterceptors, UploadedFile, Put, Delete, UploadedFiles, Query, HttpStatus, HttpException } from '@nestjs/common';
import { TransferService } from './transfer-request.service';
import { CreateTranferRequestDto } from './dto/create-transfer-request.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes, ApiBody, ApiQuery, ApiParam } from '@nestjs/swagger';
import { Permissions } from '../auth/permissions.decorator';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {  TransferType } from '@prisma/client';
import { UpdateTranferRequestDto } from './dto/update-transfer-request.dto';
import { AuthGuard } from '@nestjs/passport';
import { RejectRequestDto } from './dto/verify-transfer-request.dto';

@ApiTags('Transferring Owner Folder')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt-cookie'))
@Controller('transferring-request')
export class tranferController {
  constructor(private readonly service: TransferService) {}

  @Get('transfer-request/task')
  @ApiBearerAuth('JWT')
  @Permissions('view-transfer-request')
  @ApiOperation({ summary: 'Get next transfer request task (verify/approve)' })
  getTransferringRequestTask(@Req() req: any) {
    return this.service.getNextTransferVerificationApprovalTask(req.user.id);
  }

  @Get('transfer-request/task-count')
  @ApiBearerAuth('JWT')
  @Permissions('view-transfer-request')
  @ApiOperation({ summary: 'Get count of pending transferring request tasks' })
  getTransferringRequestTaskCount(@Req() req: any) {
    return this.service.getNextTransferVerificationApprovalTaskCount(req.user.id);
  }

  @Get('transfer-request/getAllUncompletedTasksCount')
  @ApiBearerAuth('JWT')
  @Permissions('view-transfer-request')
  @ApiOperation({
    summary:
      'Get all count of uncompleted tasks of transferring request verification and approval',
  })
  getAllUncompletedTransferRequestsCount(@Req() req: any) {
    return this.service.getAllUncompletedTransferRequestsCount(req.user.id);
  }

  @Get('transfer-request/getAllUncompletedTasks')
  @ApiBearerAuth('JWT')
  @Permissions('view-transfer-request')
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
  @Permissions('create-transfer-request')
  @ApiOperation({ summary: 'Create title deed transferring  request' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'file', maxCount: 1 }
    ])
  )
  @ApiBody({
    schema: {
      type: 'object',
      required: ['ownerFolderId', 'transferType','transferTo','newTitleDeedNum','titleDeedPurposeId','titleDeed'],
      properties: {
        ownerFolderId: { type: 'string', example: 'owner-folder-uuid' },
        transferTo: { type: 'string', example: 'new-owner-id' },
        transferType: { type: 'string', enum: Object.values(TransferType) },
        titleDeedPurposeId: { type: 'string', example: 'title deed purpose UUID' },
        description: { type: 'string', nullable: true },
        file: { type: 'string', format: 'binary', nullable: true },
      },
    },
  })
  create(
    @UploadedFiles()
    files: {
      titleDeed?: Express.Multer.File[];
      file?: Express.Multer.File[];
    },
    @Body() dto: CreateTranferRequestDto,
    @Req() req: any,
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
  @Permissions('update-transfer-request')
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
        titleDeedPurposeId: { type: 'string', example: 'title deed purpose UUID' },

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

  @Delete(':requestId/submit')
  @ApiBearerAuth('JWT')
  @Permissions('submit_change_request')
  @ApiOperation({ summary: 'Delete transferring request' })
  delete(@Param('requestId') requestId: string, @Req() req: any) {
    return this.service.deleteTransferRequest(requestId, req.user.id);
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
  @Permissions('verify-transfer-request')
  @ApiOperation({ summary: 'Verify request by subcity admin' })
  verifySubcity(@Param('requestId') requestId: string, @Req() req: any) {
    return this.service.verifyBySubcity(requestId, req.user.id);
  }

  @Post(':requestId/approve-central')
  @ApiBearerAuth('JWT')
  @Permissions('approve-transfer-request')
  @ApiOperation({ summary: 'Approve request by central admin' })
  approveCentral(@Param('requestId') requestId: string, @Req() req: any) {
    return this.service.approveByCentral(requestId, req.user.id);
  }

  @Get()
  @ApiBearerAuth('JWT') // <-- method-level for Swagger
  @Permissions('view-transfer-request')
  @ApiOperation({ summary: 'List visible transfer requests ( pagination via query )' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  async listTransferRequests(
    @Req() req: any,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
   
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


  @Post(':id/reject-subcity')
  @Permissions('verify-transfer-request')
  @ApiOperation({ summary: 'Subcity admin reject transfer request!' })
  @ApiParam({ name: 'id', description: 'Transfer request ID', type: 'string' })
  @ApiBody({ type: RejectRequestDto })
  rejectOwnerShipBySubcity(
    @Param('id') id: string,
    @Body() dto: RejectRequestDto,
    @Req() req: any,
  ) {
    return this.service.rejectBySubcity(id, dto, req.user.id);
  }



  @Post(':id/reject-central')
  @Permissions('approve-transfer-request')
  @ApiOperation({ summary: 'Subcity admin reject transfer request!' })
  @ApiParam({ name: 'id', description: 'Transfer request ID', type: 'string' })
  @ApiBody({ type: RejectRequestDto })
  rejectOwnerShipByCentral(
    @Param('id') id: string,
    @Body() dto: RejectRequestDto,
    @Req() req: any,
  ) {
    return this.service.rejectBycentral(id, dto, req.user.id);
  }



    @Get("findTransferNotifications")
    @ApiBearerAuth('JWT') // <-- method-level for Swagger
    @Permissions('view-transfer-notification')
    @ApiOperation({ summary: 'List visible transfer notification ( pagination via query )' })
    @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
    @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
    async FindRaisedIssue(
      @Req() req: any,
      @Query('page') page: string = '1',
      @Query('limit') limit: string = '20',
    ) {
 
      if (!req.user) {
        throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
      }
  
      // Parse pagination params
      const pageNumber = Number(page) || 1;
      const limitNumber = Number(limit) || 20;
  
      // Build query object
      const query = { page: pageNumber, limit: limitNumber };
  
      // Call service
      return this.service.findTransferNotification(
        {
          id: req.user.id,
          permissions: req.user.permissions,
          subcity_id: req.user.subcity_id,
        },
        query,
      );
    }


    @Get(':refNo/get-transferring-notification-by-refno')
    @Permissions('create-transfer-request')
    @ApiOperation({ summary: 'View detail of single transferring notification by reference No!' })
    @ApiParam({ name: 'refNo', description: 'transferring request ID', type: 'string' })
    getTransferringNotificationDetailByRefNo(
    @Param('id') refNo: string) {
      return this.service.getTransferringRequestByRefNo(refNo);
    }

    @Get(':refNo/get-transferring-notification-title-deed-url-by-refno')
    @Permissions('create-transfer-request')
    @ApiOperation({ summary: 'View detail of single transferring notification by reference No!' })
    @ApiParam({ name: 'refNo', description: 'transferring request ID', type: 'string' })
    getTransferringRequestTitleDeedUrl(
      @Param('refNo') refNo: string) {
      return this.service.getTransferringRequestTitleDeedUrl(refNo);
    }


}
