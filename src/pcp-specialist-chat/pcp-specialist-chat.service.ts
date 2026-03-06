import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SendPCPChatMessageDto } from './dto/send-pcp-chat-message.dto';
import { PCPSpecialistChat, ConsultancyRequests } from '@prisma/client';
import { ObsService } from '../obs/obs.service';

@Injectable()
export class PCPSpecialistChatService {
  constructor(
    private prisma: PrismaService,
    private obsService: ObsService,
  ) {}

  async sendMessage(
    consultancyRequestId: string,
    dto: SendPCPChatMessageDto,
    file: Express.Multer.File,
    userId: string,
  ): Promise<PCPSpecialistChat> {
    const consultancyRequest = await this.prisma.consultancyRequests.findUnique({
      where: { id: consultancyRequestId },
    });

    if (!consultancyRequest) {
      throw new NotFoundException('Consultancy Request not found');
    }

    const isCreatedBy = consultancyRequest.createdById === userId;
    const isSpecialist = consultancyRequest.specialistAssignedToId === userId;

    if (!isCreatedBy && !isSpecialist) {
      throw new ForbiddenException('Not part of this chat');
    }

    // Validate that either message or file is provided
    if (!dto.message && !file) {
      throw new BadRequestException('Either message or file is required');
    }

    // Handle file upload if file is provided
    let storageKey: string | undefined;
    if (file) {
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substring(2, 8);
      const extension = file.originalname.split('.').pop() || '';
      storageKey = `pcp-chat/${consultancyRequestId}/${timestamp}-${randomStr}.${extension}`;
      
      await this.obsService.uploadObject(
        file.buffer,
        storageKey,
        file.mimetype,
      );
    }

    return this.prisma.pCPSpecialistChat.create({
      data: {
        consultancyRequestId,
        sentById: userId,
        replyToId: dto.replyToId || undefined,
        messageType: dto.messageType,
        message: dto.message,
        fileType: dto.fileType,
        storageKey: storageKey,
      } as any,
      include: {
        sentBy: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
    });
  }

  async findMessages(
    consultancyRequestId: string,
    userId: string,
  ): Promise<(PCPSpecialistChat & { signedUrl?: string })[]> {
    const consultancyRequest = await this.prisma.consultancyRequests.findFirst({
      where: { 
        id: consultancyRequestId,
        OR: [
          { createdById: userId },
          { specialistAssignedToId: userId },
        ],
      },
    });

    if (!consultancyRequest) {
      throw new ForbiddenException('Not authorized to view messages');
    }

    const messages = await this.prisma.pCPSpecialistChat.findMany({
      where: {
        consultancyRequestId,
        isDeleted: false,
      },
      include: {
        sentBy: {
          select: {
            id: true,
            fullName: true,
          },
        },
        replyTo: {
          include: {
            sentBy: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Add signedUrl for messages with storageKey
    const messagesWithSignedUrls = await Promise.all(
      messages.map(async (msg: any) => {
        if (msg.storageKey) {
          const signedUrl = await this.obsService.getObjectUrl(msg.storageKey);
          return { ...msg, signedUrl };
        }
        return msg;
      }),
    );

    return messagesWithSignedUrls;
  }

  async findMessage(
    messageId: string,
    userId: string,
  ): Promise<PCPSpecialistChat & { signedUrl?: string }> {
    const message = await this.prisma.pCPSpecialistChat.findUnique({
      where: { id: messageId },
      include: {
        sentBy: {
          select: {
            id: true,
            fullName: true,
          },
        },
        replyTo: {
          include: {
            sentBy: true,
          },
        },
        ConsultancyRequest: true,
      },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    const msg = message as any;

    // Check if user is part of the consultancy request
    const isPartOfChat = 
      msg.ConsultancyRequest.createdById === userId ||
      msg.ConsultancyRequest.specialistAssignedToId === userId;

    if (!isPartOfChat) {
      throw new ForbiddenException('Not authorized to view this message');
    }

    // Add signedUrl if storageKey exists
    if (msg.storageKey) {
      const signedUrl = await this.obsService.getObjectUrl(msg.storageKey);
      return { ...msg, signedUrl };
    }

    return msg;
  }

  async deleteMessage(messageId: string, userId: string): Promise<{ message: string }> {
    const message = await this.prisma.pCPSpecialistChat.findUnique({
      where: { id: messageId },
      include: {
        ConsultancyRequest: true,
      },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    // Check if user is the sender
    if (message.sentById !== userId) {
      throw new ForbiddenException('Not authorized to delete this message');
    }

    await this.prisma.pCPSpecialistChat.update({
      where: { id: messageId },
      data: {
        isDeleted: true,
      },
    });

    return { message: 'Message deleted successfully' };
  }

  async markMessagesAsSeen(
    consultancyRequestId: string,
    userId: string,
  ): Promise<{ count: number }> {
    const consultancyRequest = await this.prisma.consultancyRequests.findFirst({
      where: {
        id: consultancyRequestId,
        OR: [
          { createdById: userId },
          { specialistAssignedToId: userId },
        ],
      },
    });

    if (!consultancyRequest) {
      throw new ForbiddenException('Not authorized to view messages');
    }

    // Mark all messages sent by OTHER users as seen
    const result = await this.prisma.pCPSpecialistChat.updateMany({
      where: {
        consultancyRequestId,
        sentById: { not: userId },
        isSeen: false,
      },
      data: {
        isSeen: true,
      },
    });

    return { count: result.count };
  }
}
