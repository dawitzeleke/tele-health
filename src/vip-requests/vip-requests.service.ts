import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVipRequestDto } from './dto/create-vip-request.dto';
import { ForwardVipRequestDto } from './dto/forward-vip-request.dto';
import { ToggleChatDto } from './dto/toggle-chat.dto';
import { SendChatMessageDto } from './dto/send-chat-message.dto';
import { vipRequestStatus, vipRequestType, VIPRequest, chatMessages } from '@prisma/client';

@Injectable()
export class VipRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateVipRequestDto, userId: string): Promise<VIPRequest> {
    const patient = await this.prisma.user.findUnique({
      where: { id: dto.patientId }
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    const duplicate = await this.prisma.vIPRequest.findFirst({
      where: {
        patientId: dto.patientId,
        vipRequestType: dto.vipRequestType,
        status: {
          not: vipRequestStatus.Closed
        }
      }
    });

    if (duplicate) {
      throw new BadRequestException('Patient already has an active VIP request of this type');
    }

    const vipRequest = await this.prisma.vIPRequest.create({
      data: dto,
      include: {
        patient: {
          select: {
            id: true,
            fullName: true
          }
        },
        assignedGp: true,
        specialist: true,
        consultancyService: true
      }
    });

    return vipRequest;
  }

  async findOwn(userId: string): Promise<VIPRequest[]> {
    return this.prisma.vIPRequest.findMany({
      where: {
        patientId: userId
      },
      include: {
        patient: {
          select: {
            id: true,
            fullName: true
          }
        },
        assignedGp: {
          select: {
            id: true,
            fullName: true
          }
        },
        specialist: {
          select: {
            id: true,
            fullName: true
          }
        },
        consultancyService: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  async findPending(): Promise<VIPRequest[]> {
    return this.prisma.vIPRequest.findMany({
      where: {
        status: vipRequestStatus.Submitted
      },
      include: {
        patient: {
          select: {
            id: true,
            fullName: true,
            phoneNumber: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  async accept(id: string, userId: string): Promise<VIPRequest> {
    const vipRequest = await this.prisma.vIPRequest.findUnique({
      where: { id }
    });

    if (!vipRequest) {
      throw new NotFoundException('VIP Request not found');
    }

    if (vipRequest.status !== vipRequestStatus.Submitted) {
      throw new BadRequestException('Can only accept Submitted requests');
    }

    if (vipRequest.assignedGpId) {
      throw new BadRequestException('Already assigned to a GP');
    }

    return this.prisma.vIPRequest.update({
      where: { id },
      data: {
        assignedGpId: userId,
        status: vipRequestStatus.Accepted
      },
      include: {
        patient: true,
        assignedGp: true
      }
    });
  }

  async forward(id: string, dto: ForwardVipRequestDto, userId: string): Promise<VIPRequest> {
    const vipRequest = await this.prisma.vIPRequest.findUnique({
      where: { id }
    });

    if (!vipRequest) {
      throw new NotFoundException('VIP Request not found');
    }

    if (vipRequest.status !== vipRequestStatus.Accepted) {
      throw new BadRequestException('Can only forward Accepted requests');
    }

    if (vipRequest.assignedGpId !== userId) {
      throw new ForbiddenException('Not authorized to forward this request');
    }

    const specialist = await this.prisma.user.findUnique({
      where: { id: dto.specialistId }
    });

    if (!specialist) {
      throw new NotFoundException('Specialist not found');
    }

    const consultancyService = await this.prisma.consultancyServices.findUnique({
      where: { id: dto.consultancyServiceId }
    });

    if (!consultancyService) {
      throw new NotFoundException('Consultancy service not found');
    }

    return this.prisma.vIPRequest.update({
      where: { id },
      data: {
        specialistId: dto.specialistId,
        consultancyServiceId: dto.consultancyServiceId,
        status: vipRequestStatus.Forwarded
      },
      include: {
        specialist: true,
        consultancyService: true
      }
    });
  }

  async appoint(id: string, userId: string): Promise<VIPRequest> {
    const vipRequest = await this.prisma.vIPRequest.findUnique({
      where: { id }
    });

    if (!vipRequest) {
      throw new NotFoundException('VIP Request not found');
    }

    if (vipRequest.status !== vipRequestStatus.Forwarded) {
      throw new BadRequestException('Can only appoint Forwarded requests');
    }

    if (vipRequest.specialistId !== userId) {
      throw new ForbiddenException('Not authorized to appoint this request');
    }

    return this.prisma.vIPRequest.update({
      where: { id },
      data: {
        status: vipRequestStatus.Appointed
      }
    });
  }

  async close(id: string, userId: string): Promise<VIPRequest> {
    const vipRequest = await this.prisma.vIPRequest.findUnique({
      where: { id }
    });

    if (!vipRequest) {
      throw new NotFoundException('VIP Request not found');
    }
const activeStatuses: vipRequestStatus[] = [
  vipRequestStatus.Accepted,
  vipRequestStatus.Forwarded,
  vipRequestStatus.Appointed
];

if (!activeStatuses.includes(vipRequest.status)) {
  throw new BadRequestException('Can only close active requests');
}


    if (vipRequest.assignedGpId !== userId && vipRequest.specialistId !== userId) {
      throw new ForbiddenException('Not authorized to close this request');
    }

    return this.prisma.vIPRequest.update({
      where: { id },
      data: {
        status: vipRequestStatus.Closed
      }
    });
  }

  async toggleChat(id: string, dto: ToggleChatDto, userId: string): Promise<VIPRequest> {
    const vipRequest = await this.prisma.vIPRequest.findUnique({
      where: { id }
    });

    if (!vipRequest) {
      throw new NotFoundException('VIP Request not found');
    }

    if (vipRequest.assignedGpId !== userId && vipRequest.specialistId !== userId) {
      throw new ForbiddenException('Not authorized to toggle chat');
    }

    const updateData: any = {};

    if (dto.chatType === 'gp' && vipRequest.assignedGpId === userId) {
      updateData.isGpuChatStarted = !vipRequest.isGpuChatStarted;
    } else if (dto.chatType === 'specialist' && vipRequest.specialistId === userId) {
      updateData.isSpecialistChatStarted = !vipRequest.isSpecialistChatStarted;
    } else {
      throw new ForbiddenException('Not authorized for this chat type');
    }

    return this.prisma.vIPRequest.update({
      where: { id },
      data: updateData
    });
  }

  async sendMessage(id: string, dto: SendChatMessageDto, userId: string): Promise<chatMessages> {
    const vipRequest = await this.prisma.vIPRequest.findUnique({
      where: { id }
    });

    if (!vipRequest) {
      throw new NotFoundException('VIP Request not found');
    }

    const isGp = vipRequest.assignedGpId === userId;
    const isSpecialist = vipRequest.specialistId === userId;
    const isPatient = vipRequest.patientId === userId;

    if (!isGp && !isSpecialist && !isPatient) {
      throw new ForbiddenException('Not part of this chat');
    }

    // Check if chat is enabled for gp/specialist chats
    if (isGp && !vipRequest.isGpuChatStarted) {
      throw new BadRequestException('GP chat not enabled');
    }

    if (isSpecialist && !vipRequest.isSpecialistChatStarted) {
      throw new BadRequestException('Specialist chat not enabled');
    }

    // Patient can always chat if assigned?

    return this.prisma.chatMessages.create({
      data: {
        VIPRequestid: id,
        sentById: userId,
        replyToId: dto.replyToId || undefined,
        messageType: dto.messageType,
        message: dto.message,
        fileType: dto.fileType
      },
      include: {
        sentBy: {
          select: {
            id: true,
            fullName: true
          }
        },
        replyTo: true,
        VIPRequest: true
      }
    });
  }

  async findMessages(id: string, userId: string): Promise<chatMessages[]> {
    const vipRequest = await this.prisma.vIPRequest.findFirst({
      where: { 
        id,
        OR: [
          { patientId: userId },
          { assignedGpId: userId },
          { specialistId: userId }
        ]
      }
    });

    if (!vipRequest) {
      throw new ForbiddenException('Not authorized to view messages');
    }

    return this.prisma.chatMessages.findMany({
      where: {
        VIPRequestid: id
      },
      include: {
        sentBy: {
          select: {
            id: true,
            fullName: true
          }
        },
        replyTo: {
          include: {
            sentBy: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    });
  }
}