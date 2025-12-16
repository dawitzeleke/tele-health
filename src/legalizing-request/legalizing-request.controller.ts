import { Controller, Post, Body, Param, Req, UseGuards, Get, UseInterceptors, UploadedFile, Put, Delete, UploadedFiles, Query, HttpStatus, HttpException } from '@nestjs/common';
import { LegalizingService } from './legalizing-request.service';
import { CreateLegalizingRequestDto } from './dto/create-legalizing-request.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes, ApiBody, ApiQuery, ApiParam } from '@nestjs/swagger';
import { Permissions } from '../auth/permissions.decorator';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { UpdateLegalizingRequestDto } from './dto/update-legalizing-request.dto';
import { AuthGuard } from '@nestjs/passport';
import { RejectRequestDto } from './dto/verify-legalizing-request.dto';

@ApiTags('Legalizing Owner Folder')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt-cookie'))
@Controller('legalizing-request')
export class legalizingController {
  constructor(private readonly service: LegalizingService) {}

  @Get('legalizing-request/task')
  @ApiBearerAuth('JWT')
  @Permissions('view-legalizing-request')
  @ApiOperation({ summary: 'Get next legalizing request task (verify/approve)' })
  getLegalizingingRequestTask(@Req() req: any) {
    return this.service.getNextLegalizingVerificationApprovalTask(req.user.id);
  }

  @Get('legalizing-request/task-count')
  @ApiBearerAuth('JWT')
  @Permissions('view-legalizing-request')
  @ApiOperation({ summary: 'Get count of pending legalizing request tasks' })
  getLegalizingRequestTaskCount(@Req() req: any) {
    return this.service.getNextLegalizingVerificationApprovalTaskCount(req.user.id);
  }

  @Get('legalizing-request/getAllUncompletedTasksCount')
  @ApiBearerAuth('JWT')
  @Permissions('view-legalizing-request')
  @ApiOperation({
    summary:
      'Get all count of uncompleted tasks of legalizing request verification and approval',
  })
  getAllUncompletedLegalizingRequestsCount(@Req() req: any) {
    return this.service.getAllUncompletedLegalizingRequestsCount(req.user.id);
  }

  @Get('legalizing-request/getAllUncompletedTasks')
  @ApiBearerAuth('JWT')
  @Permissions('view-legalizing-request')
  @ApiOperation({
    summary:
      'Get all uncompleted tasks of legalizing request verification and approval',
  })
  getAllUncompletedTasks(@Req() req: any) {
    return this.service.getAllUncompletedLegalizingRequests(req.user.id);
  }


  @Get('legalizing-requests/details/:id')
  @ApiBearerAuth('JWT')
  @Permissions('view-legalizing-request')
  @ApiOperation({ summary: 'Get legalizing request details' })
  getOneLegalizingRequest(@Param('id') id: string) {
    return this.service.getOneLegalizingRequest(id);
  }


  @Post()
  @ApiBearerAuth('JWT')
  @Permissions('create-legalizing-request')
  @ApiOperation({ summary: 'Create legalizing  request' })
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
      required: ['ownerFolderId','newTitleDeedNum','serialNum','documentCategoryId','firstPointX','firstPointY','titleDeedPurposeId','titleDeed'],
      properties: {
        ownerFolderId: { type: 'string', example: 'owner-folder-uuid' },
        newTitleDeedNum: { type: 'string', example: 'Title deed 001' },
        serialNum: { type: 'string', example: 'Serial 001' },
        notificationRefNo: { type: 'string', example: 'DAMS/98765432/25' , nullable: true},
        documentCategoryId: { type: 'string', example: 'New document category UUID' },
        firstPointX: {
          type: 'number',
          format: 'float',
        },
                firstPointY: {
          type: 'number',
          format: 'float',
        },
        titleDeedPurposeId: { type: 'string', example: 'title deed purpose UUID' },
        description: { type: 'string', nullable: true },
        titleDeed: { type: 'string', format: 'binary' },
      },
    },
  })
  create(
    @UploadedFiles()
    files: {
      titleDeed?: Express.Multer.File[];
    },
    @Body() dto: CreateLegalizingRequestDto,
    @Req() req: any,
  ) {
    return this.service.createLegalizingRequest(
      dto,
      req.user.id,
      files?.titleDeed?.[0],
    );
  }


  @Put(':id')
  @ApiBearerAuth('JWT')
  @Permissions('update-legalizing-request')
  @ApiOperation({ summary: 'Update legalizing request (only if status is CREATED)' })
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
      required: ['newTitleDeedNum','serialNum','documentCategoryId','firstPointX','firstPointY','titleDeedPurposeId','titleDeed'],
      properties: {
        newTitleDeedNum: { type: 'string', example: 'Title deed 001' },
        serialNum: { type: 'string', example: 'Serial 001' },
        notificationRefNo: { type: 'string', example: 'DAMS/98765432/25' , nullable: true},
        documentCategoryId: { type: 'string', example: 'New document category UUID' },
        firstPointX: {
          type: 'number',
          format: 'float',
        },
                firstPointY: {
          type: 'number',
          format: 'float',
        },
        titleDeedPurposeId: { type: 'string', example: 'title deed purpose UUID' },
        description: { type: 'string', nullable: true },
        titleDeed: { type: 'string', format: 'binary' },
      },
    },
  })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateLegalizingRequestDto,
    @Req() req: any,
    @UploadedFiles()
    files: {
      titleDeed?: Express.Multer.File[];
    },
  ) {
    return this.service.updateLegalizingRequest(
      id,
      dto,
      req.user.id,
      files?.titleDeed?.[0], // new title deed file
    );
  }

  @Delete(':requestId/submit')
  @ApiBearerAuth('JWT')
  @Permissions('submit_change_request')
  @ApiOperation({ summary: 'Delete legalizing request' })
  delete(@Param('requestId') requestId: string, @Req() req: any) {
    return this.service.deleteLegalizingRequest(requestId, req.user.id);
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
  @Permissions('verify-legalizing-request')
  @ApiOperation({ summary: 'Verify request by subcity admin' })
  verifySubcity(@Param('requestId') requestId: string, @Req() req: any) {
    return this.service.verifyBySubcity(requestId, req.user.id);
  }

  @Post(':requestId/approve-central')
  @ApiBearerAuth('JWT')
  @Permissions('approve-legalizing-request')
  @ApiOperation({ summary: 'Approve request by central admin' })
  approveCentral(@Param('requestId') requestId: string, @Req() req: any) {
    return this.service.approveByCentral(requestId, req.user.id);
  }

  @Get()
  @ApiBearerAuth('JWT') // <-- method-level for Swagger
  @Permissions('view-legalizing-request')
  @ApiOperation({ summary: 'List visible legalizing requests ( pagination via query )' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  async listLegalizingRequests(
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
  @Permissions('verify-legalizing-request')
  @ApiOperation({ summary: 'Subcity admin reject legalizing request!' })
  @ApiParam({ name: 'id', description: 'legalizing request ID', type: 'string' })
  @ApiBody({ type: RejectRequestDto })
  rejectOwnerShipBySubcity(
    @Param('id') id: string,
    @Body() dto: RejectRequestDto,
    @Req() req: any,
  ) {
    return this.service.rejectBySubcity(id, dto, req.user.id);
  }



  @Post(':id/reject-central')
  @Permissions('approve-legalizing-request')
  @ApiOperation({ summary: 'Subcity admin reject legalizing request!' })
  @ApiParam({ name: 'id', description: 'legalizing request ID', type: 'string' })
  @ApiBody({ type: RejectRequestDto })
  rejectOwnerShipByCentral(
    @Param('id') id: string,
    @Body() dto: RejectRequestDto,
    @Req() req: any,
  ) {
    return this.service.rejectBycentral(id, dto, req.user.id);
  }



    @Get("findLegalizingNotifications")
    @ApiBearerAuth('JWT') // <-- method-level for Swagger
    @Permissions('view-legalizing-notification')
    @ApiOperation({ summary: 'List visible legalizing notification ( pagination via query )' })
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
      return this.service.findLegalizingNotification(
        {
          id: req.user.id,
          permissions: req.user.permissions,
          subcity_id: req.user.subcity_id,
        },
        query,
      );
    }




  



}
