import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVipRequestDto } from './dto/create-vip-request.dto';
// import { ForwardVipRequestDto } from './dto/forward-vip-request.dto';
import { ToggleChatDto } from './dto/toggle-chat.dto';
import { SendChatMessageDto } from './dto/send-chat-message.dto';
import { AppointVipRequestDto } from './dto/appoint-vip-request.dto';
import { RejectVipRequestDto } from './dto/reject-vip-request.dto';
import { HoldVipRequestDto } from './dto/hold-vip-request.dto';
import { GetAvailableSlotsDto } from './dto/get-available-slots.dto';
import { vipRequestStatus, vipRequestType, VIPRequest, chatMessages, Days, User } from '@prisma/client';
import { ObsService } from '../obs/obs.service';

@Injectable()
export class VipRequestsService {
  constructor(
    private prisma: PrismaService,
    private obsService: ObsService
  ) {}

  async create(dto: CreateVipRequestDto, user: User): Promise<VIPRequest> {
    const patient = await this.prisma.patients.findFirst({
      where: { userId: user.id }
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    const duplicate = await this.prisma.vIPRequest.findFirst({
      where: {
        patientId: patient.id,
        status: {
          not: vipRequestStatus.Closed
        }
      }
    });

    if (duplicate) {
      throw new BadRequestException('Patient already has an active VIP request of this type');
    }

    const vipRequest = await this.prisma.vIPRequest.create({
      data: {...dto,patientId: patient.id,},
      include: {
        patient: {
          select: {
            id: true,
            firstName: true,
            middleName: true,
            lastName:true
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
            firstName: true,
            middleName: true,
            lastName:true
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
            firstName: true,
            middleName: true,
            lastName:true,
            phoneNumber: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  // Get available slots for a specialist on a given date
  async getAvailableSlots(date: string, specialistId: string): Promise<{ startTime: string; endTime: string }[]> {
    // Parse the date and detect the day of the week
    const requestedDate = new Date(date);
    
    if (isNaN(requestedDate.getTime())) {
      throw new BadRequestException('Invalid date format');
    }

    // Get the day of the week in English
    const dayOfWeek = requestedDate.toLocaleDateString('en-US', { weekday: 'long' });
    
    // Map the day name to the Days enum (handling potential case differences)
    const dayMap: Record<string, Days> = {
      'Monday': Days.Monday,
      'Tuesday': Days.Teusday, // Note: Schema has typo 'Teusday'
      'Wednesday': Days.Wednesday,
      'Thursday': Days.Thrusday, // Note: Schema has typo 'Thrusday'
      'Friday': Days.Friday,
      'Saturday': Days.Saturday,
      'Sunday': Days.Sunday
    };
    
    const dayEnum = dayMap[dayOfWeek];
    
    if (!dayEnum) {
      throw new BadRequestException('Invalid day of week');
    }

    // Get specialist's available times for that day
    const specialistAvailability = await this.prisma.specialistAvailableTime.findMany({
      where: {
        specialistId: specialistId,
        day: dayEnum
      }
    });

    if (!specialistAvailability || specialistAvailability.length === 0) {
      return []; // No availability on this day
    }

    // Get existing appointments for this specialist on the given date
    const dateStart = new Date(date);
    dateStart.setHours(0, 0, 0, 0);
    const dateEnd = new Date(date);
    dateEnd.setHours(23, 59, 59, 999);

    const existingAppointments = await this.prisma.vIPRequest.findMany({
      where: {
        specialistId: specialistId,
        status: {
          in: [vipRequestStatus.Appointed, vipRequestStatus.Started]
        },
        startTime: {
          gte: dateStart,
          lte: dateEnd
        },
        endTime: {
          not: null
        }
      },
      select: {
        startTime: true,
        endTime: true
      }
    });

    // Filter out any null values and calculate available slots
    const validAppointments = existingAppointments.filter(
      apt => apt.startTime !== null && apt.endTime !== null
    );

    // Calculate available slots based on specialist availability minus existing appointments
    const availableSlots: { startTime: string; endTime: string }[] = [];

    for (const avail of specialistAvailability) {
      // Convert available times to Date objects with the requested date
      const availStart = new Date(date);
      const availStartTime = new Date(avail.startTime);
      availStart.setHours(availStartTime.getHours(), availStartTime.getMinutes(), 0, 0);

      const availEnd = new Date(date);
      const availEndTime = new Date(avail.endTime);
      availEnd.setHours(availEndTime.getHours(), availEndTime.getMinutes(), 0, 0);

      // Find gaps between existing appointments within this availability window
      let currentSlotStart = availStart;

      // Sort existing appointments by start time
      const sortedAppointments = validAppointments
        .filter(apt => {
          const aptStart = new Date(apt.startTime!);
          return aptStart >= availStart && aptStart < availEnd;
        })
        .sort((a, b) => new Date(a.startTime!).getTime() - new Date(b.startTime!).getTime());

      for (const apt of sortedAppointments) {
        const aptStart = new Date(apt.startTime!);
        const aptEnd = new Date(apt.endTime!);

        // If there's a gap before this appointment, add it as available
        if (currentSlotStart < aptStart) {
          availableSlots.push({
            startTime: currentSlotStart.toISOString(),
            endTime: aptStart.toISOString()
          });
        }

        // Move current slot start to after this appointment
        if (currentSlotStart < aptEnd) {
          currentSlotStart = aptEnd;
        }
      }

      // If there's remaining time after last appointment, add it
      if (currentSlotStart < availEnd) {
        availableSlots.push({
          startTime: currentSlotStart.toISOString(),
          endTime: availEnd.toISOString()
        });
      }
    }

    return availableSlots;
  }

  // Randomly accept a pending request based on request time (earlier requests have higher chance)
  async acceptRandom(userId: string, branchId: string): Promise<VIPRequest | null> {
    // Get all pending requests ordered by creation time, filtered by user's branch
    const pendingRequests = await this.prisma.vIPRequest.findMany({
      where: {
        status: vipRequestStatus.Submitted,
        branchId: branchId
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    if (pendingRequests.length === 0) {
      return null;
    }

    // Simply select the first/earliest request (no random)
    const selectedRequest = pendingRequests[0];

    // Accept the selected request
    return this.prisma.vIPRequest.update({
      where: { id: selectedRequest.id },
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


  // Forward method removed - GP now directly appoints with specialist, consultancy service, date and time

  async appoint(id: string, dto: AppointVipRequestDto, userId: string): Promise<VIPRequest> {
    const vipRequest = await this.prisma.vIPRequest.findUnique({
      where: { id }
    });

    if (!vipRequest) {
      throw new NotFoundException('VIP Request not found');
    }

    // Check if request is in Accepted status
    if (vipRequest.status !== vipRequestStatus.Accepted) {
      throw new BadRequestException('Can only appoint Accepted requests');
    }

    // Only the assigned GP can appoint
    if (vipRequest.assignedGpId !== userId) {
      throw new ForbiddenException('Not authorized to appoint this request');
    }

    // Verify specialist exists
    const specialist = await this.prisma.user.findUnique({
      where: { id: dto.specialistId }
    });

    if (!specialist) {
      throw new NotFoundException('Specialist not found');
    }

    // Verify consultancy service exists
    const consultancyService = await this.prisma.consultancyServices.findUnique({
      where: { id: dto.consultancyServiceId }
    });

    if (!consultancyService) {
      throw new NotFoundException('Consultancy service not found');
    }


    if(specialist.consultancyServiceId != dto.consultancyServiceId  )
    {
      throw new NotFoundException('Both selected specialist and consultancy services are not related!');
    }

    // Parse the appointment date and times
    const appointmentDate = new Date(dto.date);
    const appointmentStart = new Date(dto.startTime);
    const appointmentEnd = new Date(dto.endTime);

    // Check if the specialist has availability at this time
    // Get the day of the week for the appointment
    const dayOfWeek = appointmentDate.toLocaleDateString('en-US', { weekday: 'long' }) as any;
    
    // Map the day name to the Days enum (handling potential case differences)
    const dayMap: Record<string, Days> = {
      'Monday': Days.Monday,
      'Tuesday': Days.Teusday,
      'Wednesday': Days.Wednesday,
      'Thursday': Days.Thrusday,
      'Friday': Days.Friday,
      'Saturday': Days.Saturday,
      'Sunday': Days.Sunday
    };
    
    const dayEnum = dayMap[dayOfWeek];
    
    if (!dayEnum) {
      throw new BadRequestException('Invalid day of week');
    }

    // Get specialist's available times for that day
    const specialistAvailability = await this.prisma.specialistAvailableTime.findMany({
      where: {
        specialistId: dto.specialistId,
        day: dayEnum
      }
    });

    if (!specialistAvailability || specialistAvailability.length === 0) {
      throw new BadRequestException('Specialist is not available on this day');
    }

    // Check if the appointment time falls within any available slot
    const startTimeOnly = new Date(appointmentStart).toISOString().split('T')[1].slice(0, 8);
    const endTimeOnly = new Date(appointmentEnd).toISOString().split('T')[1].slice(0, 8);

    const isWithinAvailability = specialistAvailability.some(avail => {
      const availStart = new Date(avail.startTime).toISOString().split('T')[1].slice(0, 8);
      const availEnd = new Date(avail.endTime).toISOString().split('T')[1].slice(0, 8);
      return startTimeOnly >= availStart && endTimeOnly <= availEnd;
    });

    if (!isWithinAvailability) {
      throw new BadRequestException('Appointment time is not within specialist available hours');
    }

    // Check for conflicting appointments
    const dateStart = new Date(dto.date);
    dateStart.setHours(0, 0, 0, 0);
    const dateEnd = new Date(dto.date);
    dateEnd.setHours(23, 59, 59, 999);

    const conflictingAppointments = await this.prisma.vIPRequest.findMany({
      where: {
        specialistId: dto.specialistId,
        status: {
          in: [vipRequestStatus.Appointed, vipRequestStatus.Started]
        },
        startTime: {
          gte: dateStart,
          lte: dateEnd
        },
        endTime: {
          not: null
        }
      }
    });

    // Check for time conflicts
    const hasConflict = conflictingAppointments.some(apt => {
      const aptStart = new Date(apt.startTime!);
      const aptEnd = new Date(apt.endTime!);
      return appointmentStart < aptEnd && appointmentEnd > aptStart;
    });

    if (hasConflict) {
      throw new BadRequestException('Specialist has a conflicting appointment at this time');
    }

    return this.prisma.vIPRequest.update({
      where: { id },
      data: {
        specialistId: dto.specialistId,
        consultancyServiceId: dto.consultancyServiceId,
        date: appointmentDate,
        startTime: appointmentStart,
        endTime: appointmentEnd,
        status: vipRequestStatus.Appointed
      },
      include: {
        specialist: {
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
        consultancyService: true,
        patient: {
          select: {
            id: true,
            firstName: true,
            middleName: true,
            lastName: true
          }
        }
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
      vipRequestStatus.Rejected,
      vipRequestStatus.Appointed
    ];

    if (!activeStatuses.includes(vipRequest.status)) {
      throw new BadRequestException('Can only close active requests');
    }


    if ( vipRequest.assignedGpId !== userId || vipRequest.specialistId !== userId) {
      throw new ForbiddenException('Not authorized to close this request');
    }

    return this.prisma.vIPRequest.update({
      where: { id },
      data: {
        status: vipRequestStatus.Closed
      }
    });
  }

  // Reject a started request and return to Accepted status
  async reject(id: string, dto: RejectVipRequestDto, userId: string): Promise<VIPRequest> {
    const vipRequest = await this.prisma.vIPRequest.findUnique({
      where: { id }
    });

    if (!vipRequest) {
      throw new NotFoundException('VIP Request not found');
    }

    // Can only reject Started requests
    if (vipRequest.status !== vipRequestStatus.Started) {
      throw new BadRequestException('Can only reject Started requests');
    }

    // Only the assigned GP or specialist can reject
    if ( vipRequest.specialistId !== userId) {
      throw new ForbiddenException('Not authorized to reject this request');
    }

    return this.prisma.vIPRequest.update({
      where: { id },
      data: {
        rejectReason: dto.rejectReason,
        status: vipRequestStatus.Accepted,
        startTime: null,
        endTime: null
      },
      include: {
        specialist: {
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
        patient: {
          select: {
            id: true,
            firstName: true,
            middleName: true,
            lastName: true
          }
        }
      }
    });
  }

  // Hold an appointed request
  async hold(id: string, dto: HoldVipRequestDto, userId: string): Promise<VIPRequest> {
    const vipRequest = await this.prisma.vIPRequest.findUnique({
      where: { id }
    });

    if (!vipRequest) {
      throw new NotFoundException('VIP Request not found');
    }

    // Can only hold Appointed requests
    if (vipRequest.status !== vipRequestStatus.Started) {
      throw new BadRequestException('Can only hold started requests');
    }

    // Only the assigned GP or specialist can hold
    if ( vipRequest.specialistId !== userId) {
      throw new ForbiddenException('Not authorized to hold this request');
    }

    return this.prisma.vIPRequest.update({
      where: { id },
      data: {
        holdingReason: dto.holdingReason,
        status: vipRequestStatus.Holded
      },
      include: {
        specialist: {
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
        patient: {
          select: {
            id: true,
            firstName: true,
            middleName: true,
            lastName: true
          }
        }
      }
    });
  }

  // Unhold a holded request - return to Appointed status
  async unhold(id: string, userId: string): Promise<VIPRequest> {
    const vipRequest = await this.prisma.vIPRequest.findUnique({
      where: { id }
    });

    if (!vipRequest) {
      throw new NotFoundException('VIP Request not found');
    }

    // Can only unhold Holded requests
    if (vipRequest.status !== vipRequestStatus.Holded) {
      throw new BadRequestException('Can only unhold Holded requests');
    }

    // Only the assigned GP or specialist can unhold
    if (vipRequest.specialistId !== userId) {
      throw new ForbiddenException('Not authorized to unhold this request');
    }

    return this.prisma.vIPRequest.update({
      where: { id },
      data: {
        holdingReason: null,
        status: vipRequestStatus.Appointed
      },
      include: {
        specialist: {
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
        patient: {
          select: {
            id: true,
            firstName: true,
            middleName: true,
            lastName: true
          }
        }
      }
    });
  }

  // Randomly start an appointed request based on appointment date/time
  // Only starts requests where the appointment date and time have been reached
  // Selects the earliest eligible request (first row in ordered results)
  async startRandom(userId: string): Promise<VIPRequest | null> {
    // Get the current time
    const now = new Date();
    
    // Get all appointed requests for this specialist
    const allAppointedRequests = await this.prisma.vIPRequest.findMany({
      where: {
        specialistId: userId,
        status: vipRequestStatus.Appointed
      },
      orderBy: [
        { date: 'asc' },
        { startTime: 'asc' }
      ]
    });

    // Filter to only include requests where the appointment date and time have been reached
    const appointedRequests = allAppointedRequests.filter(request => {
      if (!request.date || !request.startTime) {
        return false;
      }
      
      // Combine date and startTime into a full datetime
      const appointmentDate = new Date(request.date);
      const appointmentTime = new Date(request.startTime);
      
      const appointmentDateTime = new Date(appointmentDate);
      appointmentDateTime.setHours(
        appointmentTime.getHours(),
        appointmentTime.getMinutes(),
        0,
        0
      );
      
      // Return true if the appointment time has been reached
      return now >= appointmentDateTime;
    });

    if (appointedRequests.length === 0) {
      return null;
    }

    // Check if there are already started requests
    const startedRequests = await this.prisma.vIPRequest.findMany({
      where: {
        specialistId: userId,
        status: vipRequestStatus.Started
      }
    });

    if (startedRequests.length > 0) {
      throw new BadRequestException('Cannot start a new request while another is in progress');
    }

    // Simply select the first/earliest eligible request (no random)
    const selectedRequest = appointedRequests[0];

    // Start the selected request
    return this.prisma.vIPRequest.update({
      where: { id: selectedRequest.id },
      data: {
        status: vipRequestStatus.Started
      },
      include: {
        specialist: {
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
        patient: {
          select: {
            id: true,
            firstName: true,
            middleName: true,
            lastName: true
          }
        }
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

  async sendMessage(id: string, dto: SendChatMessageDto, file: Express.Multer.File, userId: string): Promise<chatMessages> {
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
      storageKey = `vip-chat/${id}/${timestamp}-${randomStr}.${extension}`;
      
      await this.obsService.uploadObject(
        file.buffer,
        storageKey,
        file.mimetype
      );
    }

    return this.prisma.chatMessages.create({
      data: {
        VIPRequestid: id,
        sentById: userId,
        replyToId: dto.replyToId || undefined,
        messageType: dto.messageType,
        message: dto.message,
        fileType: dto.fileType,
        storageKey: storageKey
      } as any,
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

  async findMessages(id: string, userId: string): Promise<(chatMessages & { signedUrl?: string })[]> {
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

    const messages = await this.prisma.chatMessages.findMany({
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

    // Add signedUrl for messages with storageKey
    const messagesWithSignedUrls = await Promise.all(
      messages.map(async (msg: any) => {
        if (msg.storageKey) {
          const signedUrl = await this.obsService.getObjectUrl(msg.storageKey);
          return { ...msg, signedUrl };
        }
        return msg;
      })
    );

    return messagesWithSignedUrls;
  }

  async findMessage(messageId: string, userId: string): Promise<chatMessages & { signedUrl?: string }> {
    const message = await this.prisma.chatMessages.findUnique({
      where: { id: messageId },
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
        },
        VIPRequest: true
      }
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    const msg = message as any;

    // Check if user is part of the VIP request
    const isPartOfChat = 
      msg.VIPRequest.patientId === userId ||
      msg.VIPRequest.assignedGpId === userId ||
      msg.VIPRequest.specialistId === userId;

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

  async deleteMessage(messageId: string, userId: string): Promise<chatMessages> {
    const message = await this.prisma.chatMessages.findUnique({
      where: { id: messageId },
      include: {
        VIPRequest: true
      }
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    const msg = message as any;

    // Only the sender can delete their own message
    if (msg.sentById !== userId) {
      throw new ForbiddenException('Not authorized to delete this message');
    }

    // Delete the file from OBS if storageKey exists
    if (msg.storageKey) {
      try {
        await this.obsService.deleteObject(msg.storageKey);
      } catch (error) {
        // Log error but continue with message deletion
        console.error('Failed to delete file from OBS:', error);
      }
    }

    // Soft delete the message
    return this.prisma.chatMessages.update({
      where: { id: messageId },
      data: {
        isDeleted: true,
        message: '[Message deleted]',
        storageKey: null
      } as any
    });
  }

  async markMessagesAsSeen(vipRequestId: string, userId: string): Promise<{ count: number }> {
    const vipRequest = await this.prisma.vIPRequest.findFirst({
      where: {
        id: vipRequestId,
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

    // Mark all messages sent by OTHER users as seen
    const result = await this.prisma.chatMessages.updateMany({
      where: {
        VIPRequestid: vipRequestId,
        sentById: { not: userId },
        isSeen: false
      },
      data: {
        isSeen: true
      }
    });

    return { count: result.count };
  }
}