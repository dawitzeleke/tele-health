import {
  Controller,
  Post,
  Get,
  Put,
  Param,
  Body,
  UseGuards,
  Req,
  Query,
  BadRequestException,
  Delete,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { OwnerFolderService } from './owner-folder.service';
import { CreateOwnerFolderDto } from './dto/create-owner-folder.dto';
import { CreateFolderDto } from './dto/create-folder.dto';
import { CreateDocumentDto } from './dto/create-document.dto';
import { RejectDto } from './dto/reject.dto';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiConsumes,
  ApiBody,
  ApiParam,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { Permissions } from '../auth/permissions.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { UpdateFolderDto } from './dto/update-folder.dto';
import { CommentDocumentDto } from './dto/comment-document.dto';
import { CreateOwnerFolderDtoSwagger } from './dto/createownerTtitledeed.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('OwnerFolder')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard('jwt-cookie')) // add PermissionsGuard as needed
@Controller('owner-folders')
export class OwnerFolderController {
  constructor(private readonly service: OwnerFolderService) {}

  
  @Get(':ownerFolderid/transferHistory')
  @Permissions('view-owner-folder')
  @ApiOperation({ summary: 'Get transfer history' })
  getTransferHistory(@Param('ownerFolderid') id: string) {
    return this.service.getTransferHistory(id);
  }

  
  @Get('owner-folder/task')
  @Permissions('view-owner-folder')
  @ApiOperation({ summary: 'Get next owner folder task (verify/approve)' })
  getOwnerFolderTask(@Req() req: any) {
    return this.service.getOwnerVerificationApprovalTask(req.user.id);
  }

  @Get('owner-folder/task-count')
  @Permissions('view-owner-folder')
  @ApiOperation({ summary: 'Get count of pending owner folder tasks' })
  getOwnerFolderTaskCount(@Req() req: any) {
    return this.service.getOwnerVerificationApprovalTaskCount(req.user.id);
  }

  @Get('owner-folder/getAllUncompletedTasksCount')
  @Permissions('view-owner-folder')
  @ApiOperation({
    summary:
      'Get all count of uncompleted tasks of owner folder verification and approval',
  })
  getAllUncompletedTasksCount(@Req() req: any) {
    return this.service.getAllUncompletedTasksCount(req.user.id);
  }

  @Get('owner-folder/getAllUncompletedTasks')
  @Permissions('view-owner-folder')
  @ApiOperation({
    summary:
      'Get all uncompleted tasks of ownerfolder verification and approval',
  })
  getAllUncompletedTasks(@Req() req: any) {
    return this.service.getAllUncompletedTasks(req.user.id);
  }

  @Post()
  @Permissions('create-owner-folder')
  @ApiOperation({ summary: 'Create owner folder' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Create owner folder with optional title deed file',
    type: CreateOwnerFolderDtoSwagger,
  })
  @UseInterceptors(FileInterceptor('titleDeed'))
  create(
    @Body() dto: CreateOwnerFolderDto,
    @Req() req: any,
    @UploadedFile() titleDeed?: Express.Multer.File,
  ) {
    return this.service.createOwnerFolder(dto, req.user.id, titleDeed);
  }

  @Put(':id/update')
  @ApiOperation({ summary: 'Update owner folder' })
  @ApiParam({ name: 'id', description: 'Owner folder ID', type: 'string' })
  @ApiConsumes('multipart/form-data')
  @Permissions('create-owner-folder')
  @ApiBody({
    description: 'Create owner folder with optional title deed file',
    type: CreateOwnerFolderDtoSwagger,
  })
  @UseInterceptors(FileInterceptor('titleDeed'))
  update(
    @Param('id') id: string,
    @Body() dto: CreateOwnerFolderDto,
    @Req() req: any,
    @UploadedFile() titleDeed?: Express.Multer.File,
  ) {
    return this.service.updateOwnerFolder(id, dto, req.user.id, titleDeed);
  }


  @Delete(':id/delete')
  @Permissions('create-owner-folder')
  @ApiOperation({
    summary:
      'Delete owner folder',
  })
  @ApiParam({ name: 'id', description: 'Owner folder ID', type: 'string' })
  delete(@Param('id') id: string, @Req() req: any) {
    return this.service.deleteOwnerFolder(id, req.user.id);
  }


  @Post(':id/folders')
  @Permissions('create-owner-folder')
  @ApiOperation({
    summary: 'Add a subfolder (only when OwnerFolder is CREATED)',
  })
  addFolder(
    @Param('id') id: string,
    @Body() dto: CreateFolderDto,
    @Req() req: any,
  ) {
    return this.service.addFolder(id, dto, req.user.id);
  }

  @Put(':id/updatefolder')
  @Permissions('add-owner-folder')
  @ApiOperation({
    summary: 'Update a subfolder (only when OwnerFolder is CREATED)',
  })
  updateFolder(
    @Param('id') id: string,
    @Body() dto: UpdateFolderDto,
    @Req() req: any,
  ) {
    return this.service.updateFolder(id, dto, req.user.id);
  }

  @Delete(':id/deleteFolder')
  @Permissions('add-owner-folder')
  @ApiOperation({
    summary: 'Delete a subfolder (only when OwnerFolder is CREATED)',
  })
  deleteFolder(@Param('id') id: string, @Req() req: any) {
    return this.service.deleteFolder(id, req.user.id);
  }

  @Get('titleDeed/:id/get-title-deed-url')
  @Permissions('view-owner-folder')
  @ApiOperation({ summary: 'Get real title deed file URL!' })
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'Owner folder ID',
  })
  GetTitleDeedUrl(@Param('id') id: string) {
    return this.service.GetTitleDeedUrl(id);
  }


  @Post(':id/documents')
  @Permissions('add_document')
  @ApiOperation({ summary: 'Upload and add a document (only when CREATED)' })
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['name', 'ownerFolderId', 'file'], // <-- FILE REQUIRED HERE
      properties: {
        name: { type: 'string', example: 'Land Title Scan' },
        ownerFolderId: { type: 'string', example: 'owner-folder-uuid' },
        folderId: { type: 'string', example: 'folder-uuid', nullable: true },
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  addDocument(
    @Param('id') id: string,
    @Body() dto: CreateDocumentDto,
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (dto.ownerFolderId !== id) {
      throw new BadRequestException('Owner folder Id mismatch');
    }
    if (!file) {
      throw new BadRequestException('File required');
    }

    return this.service.addDocument(dto, req.user.id, file);
  }


  
  @Put(':id/updateDocument')
  @Permissions('add-owner-folder')
  @ApiOperation({
    summary: 'Update a document',
  })
  updateDocument(
    @Param('id') id: string,
    @Body() dto: UpdateDocumentDto,
    @Req() req: any,
  ) {
    return this.service.updateDocument(id, dto, req.user.id);
  }



  @Delete(':id/deleteDocument')
  @Permissions('add-owner-folder')
  @ApiOperation({
    summary: 'Delete a document',
  })
  deleteDocument(@Param('id') id: string, @Req() req: any) {
    return this.service.deleteDocument(id, req.user.id);
  }




  @Post(':id/submit')
  @Permissions('create-owner-folder')
  @ApiOperation({
    summary:
      'Submit owner folder for verification (creator only). Provide optional admins.',
  })
  @ApiParam({ name: 'id', description: 'Owner folder ID', type: 'string' })
  submit(@Param('id') id: string, @Req() req: any) {
    return this.service.submitOwnerFolder(id, req.user.id);
  }

  @Put(':id/recieve-ownership-verification')
  @Permissions('verify-owner-folder')
  @ApiParam({ name: 'id', description: 'Owner folder ID', type: 'string' })
  @ApiOperation({ summary: 'Recieve owner folder verification task!' })
  ReviewVerifySubcity(@Param('id') id: string, @Req() req: any) {
    return this.service.reviewVerifySubcity(id, req.user.id);
  }

  @Post(':id/verify-subcity')
  @Permissions('verify-owner-folder')
  @ApiOperation({ summary: 'Subcity admin verify owner folder!' })
  @ApiParam({ name: 'id', description: 'Owner folder ID', type: 'string' })
  verifySubcity(@Param('id') id: string, @Req() req: any) {
    return this.service.verifyBySubcity(id, req.user.id);
  }

  @Post(':id/reject-subcity')
  @Permissions('verify-owner-folder')
  @ApiOperation({ summary: 'Subcity admin reject owner folder!' })
  @ApiParam({ name: 'id', description: 'Owner folder ID', type: 'string' })
  @ApiBody({ type: RejectDto })
  rejectOwnerShipBySubcity(
    @Param('id') id: string,
    @Body() dto: RejectDto,
    @Req() req: any,
  ) {
    return this.service.rejectOwnerShipBySubcity(id, dto, req.user.id);
  }

  @Post(':id/verify-document')
  @Permissions('verify-owner-folder')
  @ApiOperation({ summary: 'Subcity admin verify document!' })
  @ApiParam({ name: 'id', description: 'Document ID', type: 'string' })
  @ApiResponse({ status: 200, description: 'Document verified successfully' })
  verifyDocument(@Param('id') id: string, @Req() req: any) {
    return this.service.verifyDocument(id, req.user.id);
  }

  @Get(':id/get-document-url')
  @Permissions('view-owner-folder')
  @ApiOperation({ summary: 'Get real document file URL!' })
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'Document ID',
  })
  GetDocumentUrl(@Param('id') id: string, @Req() req: any) {
    return this.service.getDocumentUrl(id, req.user.id);
  }


 
  @Get(':id/get-titleTeed-url')
  @Permissions('view-owner-folder')
  @ApiOperation({ summary: 'Get real title deed document file URL!' })
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
    description: 'Owner Folder ID',
  })
  GetTitleDeedDocumentUrl(@Param('id') id: string) {
    return this.service.getTitleDeedDocumentUrl(id);
  }

  @Post(':id/verification-commenting-document')
  @Permissions('verify-owner-folder')
  @ApiOperation({ summary: 'Subcity admin comment document!' })
  @ApiParam({ name: 'id', description: 'Document ID', type: 'string' })
  VerificationCommentDocument(
    @Param('id') id,
    @Body() dto: CommentDocumentDto,
    @Req() req: any,
  ) {
    return this.service.VerificationCommentDocument(id, dto, req.user.id);
  }

  @Post(':id/recieve-ownership-approval')
  @Permissions('verify-owner-folder')
  @ApiOperation({ summary: 'Recieve owner ship  folder approval task!' })
  ReviewOwneshipApproval(@Param('id') id: string, @Req() req: any) {
    return this.service.reviewOwneshipApproval(id, req.user.id);
  }

  @Post(':id/approve-central')
  @Permissions('approve-owner-folder')
  @ApiOperation({ summary: 'Central admin ownership folder final approval' })
  @ApiParam({ name: 'id', description: 'Owner folder ID', type: 'string' })
  approveCentral(@Param('id') id: string, @Req() req: any) {
    return this.service.approveByCentral(id, req.user.id);
  }

  @Post(':id/reject-central')
  @Permissions('approve-owner-folder')
  @ApiOperation({
    summary: 'Central admin ownership folder comment and reject',
  })
  @ApiParam({ name: 'id', description: 'Owner folder ID', type: 'string' })
  @ApiBody({ type: RejectDto })
  rejectOwnerShipByCentral(
    @Param('id') id: string,
    @Body() dto: RejectDto,
    @Req() req: any,
  ) {
    return this.service.rejectOwnerShipByCentral(id, dto, req.user.id);
  }

  @Post(':id/approve-document')
  @Permissions('approve-owner-folder')
  @ApiOperation({ summary: 'Cetral admin approve document!' })
  @ApiParam({ name: 'id', description: 'Document ID', type: 'string' })
  approveDocument(@Param('id') id, @Req() req: any) {
    return this.service.approveDocument(id, req.user.id);
  }

  @Post(':id/approval-commenting-document')
  @Permissions('approve-owner-folder')
  @ApiOperation({ summary: 'Central admin comment document!' })
  @ApiParam({ name: 'id', description: 'Document ID', type: 'string' })
  ApprovalCommentDocument(
    @Param('id') id,
    @Body() dto: CommentDocumentDto,
    @Req() req: any,
  ) {
    return this.service.ApprovalCommentDocument(id, dto, req.user.id);
  }

  @Get()
  @Permissions('view-owner-folder')
  @ApiOperation({ summary: 'List visible owner folders (pagination via query)' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  @ApiQuery({ name: 'search', required: false, type: String })
  async list(
    @Req() req: any,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('search') search?: string,
  ) {
    return this.service.findVisible(
      {
        id: req.user.id,
        permissions: req.user.permissions,
        subcity_id: req.user.subcity_id,
      },
      { page: Number(page), limit: Number(limit), search },
    );
  }


  @Get('owner-folder/:ownerFolderId/getOwnerFoldersAndDocuments')
  @Permissions('view-owner-folder')
  @ApiOperation({ summary: 'Get owner folder' })
  getOwnerFoldersAndDocuments(@Req() req: any,@Param('ownerFolderId') ownerFolderId: string) {
    return this.service.getOwnerFoldersAndDocuments({
      ownerFolderId,
      permissions: req.user.permissions
    },req.user.id);
  }

  @Get('folder/:folderId/getFolderFoldersAndDocuments')
  @Permissions('view-owner-folder')
  @ApiOperation({ summary: 'Get folder folders and documents' })
  getFolderFoldersAndDocuments(@Req() req: any,@Param('folderId') folderId: string) {
    return this.service.getFolderFoldersAndDocuments({
      folderId,
      permissions: req.user.permissions
    },req.user.id);
  }

  @Get(':woreda_id/:category_id/:owner_id')
  @Permissions('view-owner-folder')
  @ApiOperation({ summary: 'Get Woreda category ownerships' })
  getWoredaCategoryOwnerships(
    @Param('woreda_id') woredaId: string,
    @Param('category_id') categoryId: string,
    @Param('owner_id') ownerId: string,
    @Req() req
  ) {
    return this.service.getWoredaCategoryOwnerships({
      woredaId,
      categoryId,
      ownerId,
    },req.user.id,req.user.permissions);
  }

  // Controller
  @Get(':woreda_id/:category_id')
  @Permissions('view-owner-folder')
  @ApiOperation({ summary: 'Get owner folder with pagination & search' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  @ApiQuery({ name: 'search', required: false, type: String, example: 'Abebe' })
  async getWoredaCategoryOwners(
    @Param('woreda_id') woredaId: string,
    @Param('category_id') categoryId: string,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('search') search = '',
  ) {
    page = Number(page);
    limit = Number(limit);

    return this.service.getWoredaCategoryOwners({
      woredaId,
      categoryId,
      page,
      limit,
      search,
    });
  }


@Get(':id')
@Permissions('view-owner-folder')
@ApiOperation({ summary: 'Get owner folder' })
getOne(@Param('id') id: string, @Req() req: any) {
  return this.service.findOneVisible(id, {
    id: req.user.id,
    permissions: req.user.permissions,
  });
}



  


  @Put(':ownerFolderId/:assignedTo/AssignOwnerFolderVerifier')
  @Permissions('assign-verifier-of-owner-folder')
  @ApiOperation({ summary: 'Assign verifier for owner folder!' })
  AssignOwnerFolderVerifier(
    @Param('ownerFolderId') ownerFolderId: string,
    @Param('assignedTo') assignedTo: string,
  ) {
    return this.service.AssignOwnerFolderVerification(
      ownerFolderId,
      assignedTo,
    );
  }

  @Put(':ownerFolderId/:assignedTo/AssignOwnerFolderApprover')
  @Permissions('assign-approver-of-owner-folder')
  @ApiOperation({ summary: 'Assign approver for owner folder!' })
  AssignOwnerFolderApprover(
    @Param('ownerFolderId') ownerFolderId: string,
    @Param('assignedTo') assignedTo: string,
  ) {
    return this.service.AssignOwnerFolderApproval(ownerFolderId, assignedTo);
  }

  @Get(':id/getDocumentComents')
  @Permissions('view-owner-folder')
  @ApiOperation({
    summary: 'To fetch all action taken on a giveN DOCUMENTS',
  })
  getDocumentComents(@Param('id') id: string, @Req() req: any) {
    return this.service.getDocumentComents(id);
  }


  @Post(':id/freeze-unfreeze-ownerfolder')
  @Permissions('freeze-owner-folder')
  @ApiOperation({ summary: 'Freezing of owner folder' })
  @ApiParam({ name: 'id', description: 'Owner folder ID', type: 'string' })
  freezeUnfreezeOwnerFolder(@Param('id') id: string, @Req() req: any) {
    return this.service.freezeUnfreezeOwnerFolder(id, req.user.id);
  }



  @Post(':id/freeze-document')
  @Permissions('freeze-owner-folder')
  @ApiOperation({ summary: 'Central admin freeze and unfreeze document!' })
  @ApiParam({ name: 'id', description: 'Document ID', type: 'string' })
  FreezeDocument(
    @Param('id') id,
    @Req() req: any,
  ) {
    return this.service.freezeUnfreezeDocument(id, req.user.id);
  }

  



}
