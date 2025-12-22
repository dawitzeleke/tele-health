import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AuditService } from './audit.service';
import { AuditSearchDto } from './dto/audit-search.dto';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Permissions } from 'src/auth/permissions.decorator';


@ApiTags('Audits')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard('jwt-cookie'))
@Controller('audits')


export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  /**
   * GET /audits
   * Search & paginate audit logs
   */
  @Get()
  @Permissions('view-audit-logs')
  search(@Query() query: AuditSearchDto) {
    return this.auditService.searchAudits(query);
  }


  @Get("GetUniqueModels")
  @Permissions('view-audit-logs')
  uniqueModel() {
    return this.auditService.GetUniqueModels();
  }

  /**
   * GET /audits/:id
   * View audit log detail
   */
  @Get(':id')
  @Permissions('view-audit-logs')
  getDetail(@Param('id') id: string) {
    return this.auditService.getAuditDetail(id);
  }

  /**
   * GET /audits/timeline/:modelName/:recordId
   * Sequential history of a single model record
   */
  @Get('timeline/:id')
  @Permissions('view-audit-logs')
  getAuditTrail(
    @Param('id') id: string,
  ) {
    return this.auditService.getRecordAuditTrail(id);
  }


  @Get('ownerFolderAudit/:id')
  @Permissions('view-audit-logs')
  ownerFolderAudit(
    @Param('id') id: string,
  ) {
    return this.auditService.getownerFolderAudit(id);
  }


}
