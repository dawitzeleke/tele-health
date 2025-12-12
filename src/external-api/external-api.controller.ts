import {
    Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ExternalApiService } from './external-api.service';
import { ApiKeyGuard } from './guards/api-key.guard';
import { ExternalOwnerFolderSearchDto } from './dto/search-owner-folder.dto';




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
}
