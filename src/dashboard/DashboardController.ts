import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Dashboard')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('dashboard')

export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @ApiQuery({ name: 'subcityId', required: false })
  @ApiQuery({ name: 'woredaId', required: false })
  async getDashboard(
    @Req() req: any,  // <- make sure this is decorated properly
    @Query('subcityId') subcityId?: string,
    @Query('woredaId') woredaId?: string
  ) {
    console.log('REQ USER:', req.user);  // Add this to debug
    return this.dashboardService.getDashboard(req.user?.id, subcityId, woredaId);
  }

}
