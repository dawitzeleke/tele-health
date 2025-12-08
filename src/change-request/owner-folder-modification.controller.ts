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
import { CreateRequestDetailDto } from './dto/create-request-detail.dto';
import { VerifyRequestDto } from './dto/verify-request.dto';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiConsumes,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { Permissions } from '../auth/permissions.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { ChangingOwnerFolderType } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';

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
      required: ['requestType', 'ownerFolderId'],
      properties: {
        ownerFolderId: { type: 'string', example: 'owner-folder-uuid' },
        description: { type: 'string', example: 'Optional description', nullable: true },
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

  @Post(':requestId/details')
  @Permissions('add_request_detail')
  @ApiOperation({ summary: 'Add request detail (documents to add/update/delete)' })
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['requestType', 'ownerFolderId'],
      properties: {
        requestType: { type: 'string', enum: Object.values(ChangingOwnerFolderType) },
        ownerFolderId: { type: 'string', example: 'owner-folder-uuid' },
        file: { type: 'string', format: 'binary', nullable: true },
      },
    },
  })
  addDetail(@Param('requestId') requestId: string, @Body() dto: CreateRequestDetailDto, @Req() req: any, @UploadedFile() file?: Express.Multer.File) {
    const user = this.getUserOrThrow(req);
    return this.service.addRequestDetail(requestId, dto, user.id, file);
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
  verifySubcity(@Param('requestId') requestId: string, @Body() dto: VerifyRequestDto, @Req() req: any) {
    const user = this.getUserOrThrow(req);
    return this.service.verifyBySubcity(requestId, dto, user.id);
  }

  @Post(':requestId/approve-central')
  @Permissions('approve_change_request_central')
  @ApiOperation({ summary: 'Approve request by central admin' })
  approveCentral(@Param('requestId') requestId: string, @Body() dto: VerifyRequestDto, @Req() req: any) {
    const user = this.getUserOrThrow(req);
    return this.service.approveByCentral(requestId, dto, user.id);
  }


}
