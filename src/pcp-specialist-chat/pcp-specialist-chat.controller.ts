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
import { PCPSpecialistChatService } from './pcp-specialist-chat.service';
import { SendPCPChatMessageDto } from './dto/send-pcp-chat-message.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam, ApiConsumes } from '@nestjs/swagger';
import { PrismaUserInterceptor } from '../prisma/prisma-user.interceptor';
import { Permissions } from '../auth/permissions.decorator';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';

@ApiTags('PCP Specialist Chat')
@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@UseGuards(AuthGuard('jwt-cookie'), RolesGuard)
@Controller('consultancy-requests/:id/chat')
export class PCPSpecialistChatController {
  constructor(private readonly service: PCPSpecialistChatService) {}

  @Post()
  @ApiOperation({ summary: 'Send a chat message in a PCP consultancy request' })
  @ApiParam({ name: 'id', example: 'consultancy-request-uuid', description: 'Consultancy Request ID' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  sendMessage(
    @Param('id') id: string,
    @Body() dto: SendPCPChatMessageDto,
    @UploadedFile() file: Express.Multer.File,
    @Req() req,
  ) {
    return this.service.sendMessage(id, dto, file, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all chat messages for a PCP consultancy request' })
  @ApiParam({ name: 'id', example: 'consultancy-request-uuid', description: 'Consultancy Request ID' })
  findMessages(@Param('id') id: string, @Req() req) {
    return this.service.findMessages(id, req.user.id);
  }

  @Get(':messageId')
  @ApiOperation({ summary: 'Get a specific chat message' })
  @ApiParam({ name: 'id', example: 'consultancy-request-uuid', description: 'Consultancy Request ID' })
  @ApiParam({ name: 'messageId', example: 'message-uuid', description: 'Message ID' })
  findMessage(
    @Param('id') id: string,
    @Param('messageId') messageId: string,
    @Req() req,
  ) {
    return this.service.findMessage(messageId, req.user.id);
  }

  @Delete(':messageId')
  @ApiOperation({ summary: 'Delete a chat message' })
  @ApiParam({ name: 'id', example: 'consultancy-request-uuid', description: 'Consultancy Request ID' })
  @ApiParam({ name: 'messageId', example: 'message-uuid', description: 'Message ID' })
  deleteMessage(
    @Param('id') id: string,
    @Param('messageId') messageId: string,
    @Req() req,
  ) {
    return this.service.deleteMessage(messageId, req.user.id);
  }

  @Post('seen')
  @ApiOperation({ summary: 'Mark all messages as seen for a PCP consultancy request' })
  @ApiParam({ name: 'id', example: 'consultancy-request-uuid', description: 'Consultancy Request ID' })
  markMessagesAsSeen(@Param('id') id: string, @Req() req) {
    return this.service.markMessagesAsSeen(id, req.user.id);
  }
}
