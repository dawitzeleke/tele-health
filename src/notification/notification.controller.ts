import {
  Controller,
  Get,
  Delete,
  Patch,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('notifications')
@ApiBearerAuth('JWT')
@Controller('notifications')
@UseGuards(AuthGuard('jwt-cookie'))
export class NotificationController {
  constructor(private notificationService: NotificationService) {}

  @ApiOperation({ summary: 'Get all my notifications' })
  @ApiResponse({ status: 200, description: 'Return all notifications for the current user' })
  @Get()
  getAll(@Req() req) {
    return this.notificationService.getAll(req.user.id);
  }

  @ApiOperation({ summary: 'Delete a single notification' })
  @ApiResponse({ status: 200, description: 'Notification deleted successfully' })
  @Delete(':id')
  delete(@Param('id') id: string, @Req() req) {
    return this.notificationService.delete(id, req.user.id);
  }

  @ApiOperation({ summary: 'Delete all my notifications' })
  @ApiResponse({ status: 200, description: 'All notifications deleted successfully' })
  @Delete()
  deleteAll(@Req() req) {
    return this.notificationService.deleteAll(req.user.id);
  }

  @ApiOperation({ summary: 'Mark all my notifications as seen' })
  @ApiResponse({ status: 200, description: 'All notifications marked as seen' })
  @Patch('seen')
  markAllAsSeen(@Req() req) {
    return this.notificationService.markAllAsSeen(req.user.id);
  }

  @ApiOperation({ summary: 'Mark a single notification as seen' })
  @ApiResponse({ status: 200, description: 'Notification marked as seen' })
  @Patch(':id/seen')
  markSingleAsSeen(@Param('id') id: string, @Req() req) {
    return this.notificationService.markSingleAsSeen(id, req.user.id);
  }
}
