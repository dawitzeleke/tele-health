import { Controller, Post, Body, Param, Req, UseGuards, Get, UseInterceptors, UploadedFile, Put, Delete, UploadedFiles } from '@nestjs/common';
import { TransferService } from './transfer-request.service';
import { CreateTranferRequestDto } from './dto/create-transfer-request.dto';
import { VerifyRequestDto } from './dto/verify-transfer-request.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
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

  @Post()
  @Permissions('create-change-request')
  @ApiOperation({ summary: 'Create OwnerFolder change request' })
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
  @Permissions('submit_change_request')
  @ApiOperation({ summary: 'Submit request for verification' })
  submit(@Param('requestId') requestId: string, @Req() req: any) {
    return this.service.submitRequest(requestId, req.user.id);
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
