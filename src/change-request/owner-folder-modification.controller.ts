import {
  Controller,
  Post,
  Body,
  Param,
  Req,
  UseGuards,
  Get,
  UseInterceptors,
  UploadedFile,
  Put,
  Delete,
  HttpException,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { OwnerFolderModificationService } from './owner-folder-modification.service';
import { CreateChangeRequestDto } from './dto/create-change-request.dto';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiConsumes,
  ApiBody,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { Permissions } from '../auth/permissions.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { RejectRequestDto } from './dto/reject-request.dto';

@ApiTags('OwnerFolderModification')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt-cookie'))
@Controller('owner-folder-modification')
export class OwnerFolderModificationController {
  constructor(private readonly service: OwnerFolderModificationService) {}

  /** Utility to ensure user is authenticated */
  private getUserOrThrow(req: any) {
    if (!req.user) {
      throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    }
    return req.user;
  }




  @Get('change-request/task')
  @ApiBearerAuth('JWT')
  @Permissions('view-change-request')
  @ApiOperation({ summary: 'Get next change request task (verify/approve)' })
  getTransferringRequestTask(@Req() req: any) {
    return this.service.getNextChangeVerificationApprovalTask(req.user.id);
  }

  @Get('change-request/task-count')
  @ApiBearerAuth('JWT')
  @Permissions('view-change-request')
  @ApiOperation({ summary: 'Get count of pending change request tasks' })
  getTransferringRequestTaskCount(@Req() req: any) {
    return this.service.getNextChangeVerificationApprovalTaskCount(req.user.id);
  }

  @Get('change-request/getAllUncompletedTasksCount')
  @ApiBearerAuth('JWT')
  @Permissions('view-change-request')
  @ApiOperation({
    summary:
      'Get all count of uncompleted tasks of change request verification and approval',
  })
  getAllUncompletedChangeRequestsCount(@Req() req: any) {
    return this.service.getAllUncompletedChangeRequestsCount(req.user.id);
  }

  @Get('change-request/getAllUncompletedTasks')
  @ApiBearerAuth('JWT')
  @Permissions('view-change-request')
  @ApiOperation({
    summary:
      'Get all uncompleted tasks of change request verification and approval',
  })
  getAllUncompletedTasks(@Req() req: any) {
    return this.service.getAllUncompletedChangeRequests(req.user.id);
  }


   @Get()
    @ApiBearerAuth('JWT') // <-- method-level for Swagger
    @Permissions('view-change-request')
    @ApiOperation({ summary: 'List visible change requests ( pagination via query )' })
    @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
    @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
    async listChangeRequests(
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
  
    


  @Post()
  @Permissions('create-change-request')
  @ApiOperation({ summary: 'Create OwnerFolder change request' })
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['requestType', 'ownerFolderId','assignedTo','raisedIssueRefNo'],
      properties: {
        ownerFolderId: { type: 'string', example: 'owner-folder-uuid' },
        description: { type: 'string', example: 'Optional description', nullable: true },
        assignedTo: { type: 'string', example: 'assigned-to-uuid' },
        raisedIssueRefNo: { type: 'string', example: 'Optional raised Issue Ref No' },
        file: { type: 'string', format: 'binary', nullable: true },
      },
    },
  })
  create(@Body() dto: CreateChangeRequestDto, @Req() req: any, @UploadedFile() file?: Express.Multer.File) {
    const user = this.getUserOrThrow(req);
    return this.service.createChangeRequest(dto, user.id, file);
  }

  @Post(':id/UpdateChangeRequest')
  @Permissions('create-change-request')
  @ApiOperation({ summary: 'Update owner folder change request' })
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['requestType', 'ownerFolderId'],
      properties: {
        ownerFolderId: { type: 'string', example: 'owner-folder-uuid' },
        description: { type: 'string', example: 'Optional description', nullable: true },
        file: { type: 'string', format: 'binary', nullable: true },
      },
    },
  })
  update(
    @Param('id') id: string,
    @Body() dto: CreateChangeRequestDto,
    @Req() req: any,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const user = this.getUserOrThrow(req);
    return this.service.updateChangeRequest(id, dto, user.id, file);
  }

  @Delete(':id/deleteChangeRequest')
  @Permissions('create-change-request')
  @ApiOperation({ summary: 'Delete a change request for owner folder' })
  deleteChangeRequest(@Param('id') id: string, @Req() req: any) {
    const user = this.getUserOrThrow(req);
    return this.service.deleteChangeRequest(id, user.id);
  }


  @Get('getChangeRequestEncoder')
  @Permissions('create-change-request')
  @ApiOperation({ summary: 'Get change request encoder' })
  getChangeRequestEncoder( @Req() req: any) {
    const user = this.getUserOrThrow(req);
    return this.service.getChangeRequestEncoder(user.id);
  }

  

  @Post(':requestId/submit')
  @Permissions('submit_change_request')
  @ApiOperation({ summary: 'Submit request for verification' })
  submit(@Param('requestId') requestId: string, @Req() req: any) {
    const user = this.getUserOrThrow(req);
    return this.service.submitRequest(requestId, user.id);
  }

  @Post(':requestId/verify-subcity')
  @Permissions('verify_change_request_subcity')
  @ApiOperation({ summary: 'Verify request by subcity admin' })
  verifySubcity(@Param('requestId') requestId: string, @Req() req: any) {
    const user = this.getUserOrThrow(req);
    return this.service.verifyBySubcity(requestId, user.id);
  }

  @Post(':requestId/approve-central')
  @Permissions('approve_change_request_central')
  @ApiOperation({ summary: 'Approve request by central admin' })
  approveCentral(@Param('requestId') requestId: string, @Req() req: any) {
    const user = this.getUserOrThrow(req);
    return this.service.approveByCentral(requestId, user.id);
  }

  
    @Post(':id/reject-subcity')
    @Permissions('verify-change-request')
    @ApiOperation({ summary: 'Subcity admin reject transfer request!' })
    @ApiParam({ name: 'id', description: 'Transfer request ID', type: 'string' })
    @ApiBody({ type: RejectRequestDto })
    rejectOwnerShipBySubcity(
      @Param('id') id: string,
      @Body() dto: RejectRequestDto,
      @Req() req: any,
    )
    {
      return this.service.rejectBySubcity(id, dto, req.user.id);
    }
  
  
  
    @Post(':id/reject-central')
    @Permissions('approve-change-request')
    @ApiOperation({ summary: 'Subcity admin reject change request!' })
    @ApiParam({ name: 'id', description: 'Change request ID', type: 'string' })
    @ApiBody({ type: RejectRequestDto })
    rejectOwnerShipByCentral(
      @Param('id') id: string,
      @Body() dto: RejectRequestDto,
      @Req() req: any,
    ) {
      return this.service.rejectBycentral(id, dto, req.user.id);
    }
  



    @Get("findRaisedIssue")
    @ApiBearerAuth('JWT') // <-- method-level for Swagger
    @Permissions('view-raised-issues')
    @ApiOperation({ summary: 'List visible raised issue ( pagination via query )' })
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
      return this.service.findRaisedIssue(
        {
          id: req.user.id,
          permissions: req.user.permissions,
          subcity_id: req.user.subcity_id,
        },
        query,
      );
    }


    @Get(':id/get-one-change-request')
    @Permissions('view-change-request')
    @ApiOperation({ summary: 'To get single change request detail!' })
    @ApiParam({ name: 'id', description: 'Change request ID', type: 'string' })
    getChangeRequestById(
      @Param('id') id: string,
      @Req() req: any,
    )
    {
      return this.service.getChangeRequestById(id);
    }
  
  


}
