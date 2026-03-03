import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { VipRequestsService } from './vip-requests.service';
import { CreateVipRequestDto } from './dto/create-vip-request.dto';
// import { ForwardVipRequestDto } from './dto/forward-vip-request.dto';
import { ToggleChatDto } from './dto/toggle-chat.dto';
import { SendChatMessageDto } from './dto/send-chat-message.dto';
import { AppointVipRequestDto } from './dto/appoint-vip-request.dto';
import { GetAvailableSlotsDto } from './dto/get-available-slots.dto';
import { RejectVipRequestDto } from './dto/reject-vip-request.dto';
import { HoldVipRequestDto } from './dto/hold-vip-request.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam, ApiConsumes } from '@nestjs/swagger';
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
    return this.service.create(dto, req.user);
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

  @Get('available-slots')
  @ApiOperation({ summary: 'Get available slots for a specialist on a given date' })
  @ApiParam({ name: 'date', example: '2025-01-15' })
  @ApiParam({ name: 'specialistId', example: 'specialist-uuid', required: false })
  getAvailableSlots(@Body() dto: GetAvailableSlotsDto, @Req() req) {
    const specialistId = dto.specialistId || req.user.id;
    return this.service.getAvailableSlots(dto.date, specialistId);
  }

  @Post('accept-random')
  @ApiOperation({ summary: 'Randomly accept a pending VIP Request based on request time' })
  @Permissions('Accept_VIP_Request')
  acceptRandom(@Req() req) {
    return this.service.acceptRandom(req.user.id, req.user.branchId);
  }

  // Forward endpoint removed - GP now directly appoints with specialist, consultancy service, date and time

  @Post(':id/appoint')
  @ApiOperation({ summary: 'Appoint/Accept VIP Request as GP with specialist, consultancy service, date and time' })
  @ApiParam({ name: 'id', example: 'vip-request-uuid' })
  @Permissions('Accept_VIP_Request')
  appoint(@Param('id') id: string, @Body() dto: AppointVipRequestDto, @Req() req) {
    return this.service.appoint(id, dto, req.user.id);
  }

  @Post(':id/reject')
  @ApiOperation({ summary: 'Reject a started VIP Request and return to Accepted status' })
  @ApiParam({ name: 'id', example: 'vip-request-uuid' })
  reject(@Param('id') id: string, @Body() dto: RejectVipRequestDto, @Req() req) {
    return this.service.reject(id, dto, req.user.id);
  }

  @Post(':id/hold')
  @ApiOperation({ summary: 'Hold an appointed VIP Request' })
  @ApiParam({ name: 'id', example: 'vip-request-uuid' })
  hold(@Param('id') id: string, @Body() dto: HoldVipRequestDto, @Req() req) {
    return this.service.hold(id, dto, req.user.id);
  }

  @Post(':id/unhold')
  @ApiOperation({ summary: 'Unhold a holded VIP Request and return to Appointed status' })
  @ApiParam({ name: 'id', example: 'vip-request-uuid' })
  unhold(@Param('id') id: string, @Req() req) {
    return this.service.unhold(id, req.user.id);
  }

  @Post('start-random')
  @ApiOperation({ summary: 'Randomly start an appointed VIP Request based on appointment time' })
  startRandom(@Req() req) {
    return this.service.startRandom(req.user.id);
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
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  sendMessage(
    @Param('id') id: string,
    @Body() dto: SendChatMessageDto,
    @UploadedFile() file: Express.Multer.File,
    @Req() req
  ) {
    return this.service.sendMessage(id, dto, file, req.user.id);
  }

  @Get(':id/messages')
  @ApiOperation({ summary: 'Get chat messages' })
  @ApiParam({ name: 'id', example: 'vip-request-uuid' })
  getMessages(@Param('id') id: string, @Req() req) {
    return this.service.findMessages(id, req.user.id);
  }

  @Get(':id/messages/:messageId')
  @ApiOperation({ summary: 'Get a specific chat message' })
  @ApiParam({ name: 'id', example: 'vip-request-uuid' })
  @ApiParam({ name: 'messageId', example: 'message-uuid' })
  getMessage(
    @Param('id') id: string,
    @Param('messageId') messageId: string,
    @Req() req
  ) {
    return this.service.findMessage(messageId, req.user.id);
  }

  @Delete(':id/messages/:messageId')
  @ApiOperation({ summary: 'Delete a chat message' })
  @ApiParam({ name: 'id', example: 'vip-request-uuid' })
  @ApiParam({ name: 'messageId', example: 'message-uuid' })
  deleteMessage(
    @Param('id') id: string,
    @Param('messageId') messageId: string,
    @Req() req
  ) {
    return this.service.deleteMessage(messageId, req.user.id);
  }

  @Post(':id/messages/seen')
  @ApiOperation({ summary: 'Mark all messages as seen for a VIP request' })
  @ApiParam({ name: 'id', example: 'vip-request-uuid' })
  markMessagesAsSeen(@Param('id') id: string, @Req() req) {
    return this.service.markMessagesAsSeen(id, req.user.id);
  }
}