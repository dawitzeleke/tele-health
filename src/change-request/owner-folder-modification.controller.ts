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

  @Post()
  @Permissions('create-change-request')
  @ApiOperation({ summary: 'Create OwnerFolder change request' })
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['requestType', 'ownerFolderId','assignedTo'],
      properties: {
        ownerFolderId: { type: 'string', example: 'owner-folder-uuid' },
        description: { type: 'string', example: 'Optional description', nullable: true },
        assignedTo: { type: 'string', example: 'assigned-to-uuid' },
        raisedIssueRefNo: { type: 'string', example: 'Optional raised Issue Ref No', nullable: true },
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
  


}
