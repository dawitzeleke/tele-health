import {
    Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ExternalApiService } from './external-api.service';
import { ApiKeyGuard } from './guards/api-key.guard';
import { ExternalOwnerFolderSearchDto } from './dto/search-owner-folder.dto';
import { RaiseIssueDto } from './dto/raised-issue.dto';
import { ApiBody, ApiConsumes, ApiOperation } from '@nestjs/swagger';
import { FileFieldsInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { CreateTransferNotificationDto } from './dto/transfer-notification.dto';
import { CreateLegalizeNotificationDto } from './dto/legalize-notification.dto';




@Controller('external')
@UseGuards(ApiKeyGuard)
export class ExternalApiController {
  constructor(private service: ExternalApiService) {}

  @Post('search')
  search(@Body() dto: ExternalOwnerFolderSearchDto) {
    return this.service.paginatedSearch(dto);
  }

  @Get('ownerFolder/:id')
  async getNestedById(@Param('id') id: string, @Req() req) {
    this.service.validateClientIp(req.ip);
    return this.service.getNestedByOwnerFolderId(id);
  }

  @Get('ownerFolder/ref/:refNo')
  async getNestedByRef(@Param('refNo') refNo: string, @Req() req) {
    this.service.validateClientIp(req.ip);
    return this.service.getNestedByRefNo(refNo);
  }

  @Get('refNo/:refNo/check')
  async checkRefNo(@Param('refNo') refNo: string, @Req() req) {
    this.service.validateClientIp(req.ip);
    return this.service.checkRefNo(refNo);
  }

  @Get('document/:id/url')
  async getDocumentUrl(
    @Param('id') id: string,
    @Query('viewerName') viewerName: string,
    @Query('viewerId') viewerId: string,
    @Req() req
  ) {
    this.service.validateClientIp(req.ip);
    return this.service.getApprovedDocumentUrl(id, viewerName, viewerId);
  }

  @Post('raise-issue')
  raiseIssue(@Body() dto: RaiseIssueDto) {
    return this.service.raiseIssue(dto);
  }


  @Post('transfer-notification')
  @ApiOperation({ summary: 'Create transfer notification' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'newTitleDeedFile', maxCount: 1 }, // REQUIRED
      { name: 'transferredToPhoto', maxCount: 1 }, // OPTIONAL
    ]),
  )
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        transferredFrom: { type: 'string' },
        subcityName: { type: 'string' },
        woredaName: { type: 'string' },
        oldTitleDeedNum: { type: 'string' },
        refNo: { type: 'string' },
        newTitleDeedNumber: { type: 'string' },
        transferredTo: { type: 'string' },
        transferredToID: { type: 'string' },
        transferredToIDType: { type: 'string' },
        transferredToPhone: { type: 'string' },
        transferredToEmail: { type: 'string' },
        transferredToAddress: { type: 'string' },
        otherInfo: { type: 'string' },
        newTitleDeedFile: { type: 'string', format: 'binary' },
        transferredToPhoto: { type: 'string', format: 'binary' },
      },
      required: ['newTitleDeedFile'],
    },
  })
  create(
    @Body() dto: CreateTransferNotificationDto,
    @UploadedFiles()
    files: {
      newTitleDeedFile?: Express.Multer.File[];
      transferredToPhoto?: Express.Multer.File[];
    },
  ) {
    return this.service.transferNotification(dto, files);
  }


  @Post('raise-issue')
  @ApiOperation({ summary: 'Raise an issue' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        issueRaisedBy: { type: 'string' },
        customerName: { type: 'string' },
        subcityName: { type: 'string' },
        woredaName: { type: 'string' },
        titleDeedNum: { type: 'string' },
        issueDetail: { type: 'string' },
        refNo: { type: 'string' },
      },
      required: ['issueRaisedBy', 'customerName', 'issueDetail'],
    },
  })
  rai(@Body() dto: RaiseIssueDto) {
    return this.service.raiseIssue(dto);
  }




  @Post('legalize-notification')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('newTitleDeedFile')) // Singular interceptor
  // ... ApiBody schema stays the same
  legalizeNotification(
    @Body() dto: CreateLegalizeNotificationDto,
    @UploadedFile() file: Express.Multer.File, // Change to @UploadedFile() and singular 'file'
  ) {
    // If your service expects the { newTitleDeedFile: [...] } structure, 
    // wrap it here before passing it:
    const files = {
      newTitleDeedFile: file ? [file] : [],
    };
    
    return this.service.legalizeNotification(dto, files);
  }




}
