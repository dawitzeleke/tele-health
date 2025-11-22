import { Controller, Post, Body, Param, Req, UseGuards, Get, UseInterceptors, UploadedFile, Put, Delete } from '@nestjs/common';
import { OwnerFolderModificationService } from './owner-folder-modification.service';
import { CreateChangeRequestDto } from './dto/create-change-request.dto';
import { CreateRequestDetailDto } from './dto/create-request-detail.dto';
import { VerifyRequestDto } from './dto/verify-request.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Permissions } from '../auth/permissions.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { ChangingOwnerFolderType, TransferType } from '@prisma/client';

@ApiTags('OwnerFolderModification')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('owner-folder-modification')
export class OwnerFolderModificationController {
  constructor(private readonly service: OwnerFolderModificationService) {}

  @Post()
  @Permissions('create-change-request')
  @ApiOperation({ summary: 'Create OwnerFolder change request' })
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['requestType', 'ownerFolderId'],  // REQUIRED BODY FIELDS ONLY
      properties: {
        requestType: { type: 'string', enum: Object.values(ChangingOwnerFolderType) },
        ownerFolderId: { type: 'string', example: 'owner-folder-uuid' },
        transferTo: { type: 'string', example: 'new-owner-id', nullable: true },
        tranferType: { type: 'string', enum: Object.values(TransferType), nullable: true },
        description: { type: 'string', example: 'Optional description', nullable: true },
        file: {
          type: 'string',
          format: 'binary',
          nullable: true,        // <---- VERY IMPORTANT
        },
      },
    },
  })
  create(
    @Body() dto: CreateChangeRequestDto,
    @Req() req: any,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.createChangeRequest(dto, req.user.id, file);
  }

  @Post(':id/UpdateChangeRequest')
  @Permissions('create-change-request')
  @ApiOperation({ summary: 'Update owner folder change request' })
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['requestType', 'ownerFolderId'],  // REQUIRED BODY FIELDS ONLY
      properties: {
        requestType: { type: 'string', enum: Object.values(ChangingOwnerFolderType) },
        ownerFolderId: { type: 'string', example: 'owner-folder-uuid' },
        transferTo: { type: 'string', example: 'new-owner-id', nullable: true },
        tranferType: { type: 'string', enum: Object.values(TransferType), nullable: true },
        description: { type: 'string', example: 'Optional description', nullable: true },
        file: {
          type: 'string',
          format: 'binary',
          nullable: true,        // <---- VERY IMPORTANT
        },
      },
    },
  })
  update(
    @Param('id') id: string, 
    @Body() dto: CreateChangeRequestDto,
    @Req() req: any,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.updateChangeRequest(id,dto, req.user.id, file);
  }

  @Delete(':id/deleteChangeRequest')
  @Permissions('create-change-request')
  @ApiOperation({ summary: 'Delete a change request for owner folder!' })
  deleteChangeRequest(@Param('id') id: string,  @Req() req: any) {
    return this.service.deleteChangeRequest(id, req.user.id);
  }



  @Post(':requestId/details')
  @Permissions('add_request_detail')
  @ApiOperation({ summary: 'Add request detail (documents to add/update/delete)' })

  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['requestType', 'ownerFolderId'],  // REQUIRED BODY FIELDS ONLY
      properties: {
        requestType: { type: 'string', enum: Object.values(ChangingOwnerFolderType) },
        ownerFolderId: { type: 'string', example: 'owner-folder-uuid' },
        file: {
          type: 'string',
          format: 'binary',
          nullable: true,        // <---- VERY IMPORTANT
        },
      },
    },
  })

  addDetail(@Param('requestId') requestId: string, @Body() dto: CreateRequestDetailDto, @Req() req: any,
    @UploadedFile() file?: Express.Multer.File) {
    return this.service.addRequestDetail(requestId, dto, req.user.id,file);
  }

  @Post(':requestId/submit')
  @Permissions('submit_change_request')
  @ApiOperation({ summary: 'Submit request for verification' })
  submit(@Param('requestId') requestId: string, @Body() body: { subcityAdminId?: string; centralAdminId?: string }, @Req() req: any) {
    return this.service.submitRequest(requestId, req.user.id, body.subcityAdminId, body.centralAdminId);
  }

  @Post(':requestId/verify-subcity')
  @Permissions('verify_change_request_subcity')
  @ApiOperation({ summary: 'Verify request by subcity admin' })
  verifySubcity(@Param('requestId') requestId: string, @Body() dto: VerifyRequestDto, @Req() req: any) {
    return this.service.verifyBySubcity(requestId, dto, req.user.id);
  }

  @Post(':requestId/approve-central')
  @Permissions('approve_change_request_central')
  @ApiOperation({ summary: 'Approve request by central admin' })
  approveCentral(@Param('requestId') requestId: string, @Body() dto: VerifyRequestDto, @Req() req: any) {
    return this.service.approveByCentral(requestId, dto, req.user.id);
  }
}
