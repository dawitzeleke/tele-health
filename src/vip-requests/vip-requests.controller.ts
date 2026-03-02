import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { VipRequestsService } from './vip-requests.service';
import { CreateVipRequestDto } from './dto/create-vip-request.dto';
import { ForwardVipRequestDto } from './dto/forward-vip-request.dto';
import { ToggleChatDto } from './dto/toggle-chat.dto';
import { SendChatMessageDto } from './dto/send-chat-message.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam } from '@nestjs/swagger';
import { PrismaUserInterceptor } from '../prisma/prisma-user.interceptor';
import { Permissions } from '../auth/permissions.decorator';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';

@ApiTags('VIP Requests')
@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@UseGuards(AuthGuard('jwt-cookie'), RolesGuard)
@Controller('vip-requests')
export class VipRequestsController {
  constructor(private readonly service: VipRequestsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new VIP Request' })
  create(@Body() dto: CreateVipRequestDto, @Req() req) {
    return this.service.create(dto, req.user.id);
  }

  @Get('own')
  @ApiOperation({ summary: 'Get own VIP Requests' })
  findOwn(@Req() req) {
    return this.service.findOwn(req.user.id);
  }

  @Get('pending')
  @ApiOperation({ summary: 'Get pending VIP Requests for GPs' })
  @Permissions('Accept_VIP_Request')
  findPending() {
    return this.service.findPending();
  }

  @Post(':id/accept')
  @ApiOperation({ summary: 'Accept a VIP Request as GP' })
  @ApiParam({ name: 'id', example: 'vip-request-uuid' })
  @Permissions('Accept_VIP_Request')
  accept(@Param('id') id: string, @Req() req) {
    return this.service.accept(id, req.user.id);
  }

  @Post(':id/forward')
  @ApiOperation({ summary: 'Forward VIP Request to specialist' })
  @ApiParam({ name: 'id', example: 'vip-request-uuid' })
  @Permissions('Accept_VIP_Request')
  forward(@Param('id') id: string, @Body() dto: ForwardVipRequestDto, @Req() req) {
    return this.service.forward(id, dto, req.user.id);
  }

  @Post(':id/appoint')
  @ApiOperation({ summary: 'Appoint/Accept forwarded VIP Request as specialist' })
  @ApiParam({ name: 'id', example: 'vip-request-uuid' })
  appoint(@Param('id') id: string, @Req() req) {
    return this.service.appoint(id, req.user.id);
  }

  @Post(':id/close')
  @ApiOperation({ summary: 'Close VIP Request' })
  @ApiParam({ name: 'id', example: 'vip-request-uuid' })
  close(@Param('id') id: string, @Req() req) {
    return this.service.close(id, req.user.id);
  }

  @Post(':id/toggle-chat')
  @ApiOperation({ summary: 'Toggle chat on/off' })
  @ApiParam({ name: 'id', example: 'vip-request-uuid' })
  toggleChat(@Param('id') id: string, @Body() dto: ToggleChatDto, @Req() req) {
    return this.service.toggleChat(id, dto, req.user.id);
  }

  @Post(':id/chat')
  @ApiOperation({ summary: 'Send chat message' })
  @ApiParam({ name: 'id', example: 'vip-request-uuid' })
  sendMessage(@Param('id') id: string, @Body() dto: SendChatMessageDto, @Req() req) {
    return this.service.sendMessage(id, dto, req.user.id);
  }

  @Get(':id/messages')
  @ApiOperation({ summary: 'Get chat messages' })
  @ApiParam({ name: 'id', example: 'vip-request-uuid' })
  getMessages(@Param('id') id: string, @Req() req) {
    return this.service.findMessages(id, req.user.id);
  }
}