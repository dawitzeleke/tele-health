import { Controller, Post, Body, Param, Req, UseGuards, Get } from '@nestjs/common';
import { OwnerFolderModificationService } from './owner-folder-modification.service';
import { CreateChangeRequestDto } from './dto/create-change-request.dto';
import { CreateRequestDetailDto } from './dto/create-request-detail.dto';
import { VerifyRequestDto } from './dto/verify-request.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Permissions } from '../auth/permissions.decorator';

@ApiTags('OwnerFolderModification')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('owner-folder-modification')
export class OwnerFolderModificationController {
  constructor(private readonly service: OwnerFolderModificationService) {}

  @Post()
  @Permissions('create_change_request')
  @ApiOperation({ summary: 'Create OwnerFolder change request' })
  create(@Body() dto: CreateChangeRequestDto, @Req() req: any) {
    return this.service.createChangeRequest(dto, req.user.id);
  }

  @Post(':requestId/details')
  @Permissions('add_request_detail')
  @ApiOperation({ summary: 'Add request detail (documents to add/update/delete)' })
  addDetail(@Param('requestId') requestId: string, @Body() dto: CreateRequestDetailDto, @Req() req: any) {
    return this.service.addRequestDetail(requestId, dto, req.user.id);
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
