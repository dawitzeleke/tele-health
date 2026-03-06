import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSpecialistAvailableTimeDto } from './dto/create-specialist-available-time.dto';
import { UpdateSpecialistAvailableTimeDto } from './dto/update-specialist-available-time.dto';
import { BulkCreateSpecialistAvailableTimesDto } from './dto/bulk-create-specialist-available-times.dto';

@Injectable()
export class SpecialistAvailableTimesService {
  constructor(private prisma: PrismaService) {}

  

  // Check if there's an overlapping time slot for the same specialist on the same day
  private async checkForOverlap(
    specialistId: string,
    day: string,
    startTime: string,
    endTime: string,
    excludeId?: string
  ): Promise<boolean> {
    const convertedStartTime = startTime;
    const convertedEndTime = endTime;

    const whereClause: any = {
      specialistId,
      day: day as any,
      OR: [
        // New start time falls within an existing time range
        {
          startTime: { lte: convertedStartTime },
          endTime: { gt: convertedStartTime }
        },
        // New end time falls within an existing time range
        {
          startTime: { lt: convertedEndTime },
          endTime: { gte: convertedEndTime }
        },
        // New time range completely contains an existing time range
        {
          startTime: { gte: convertedStartTime },
          endTime: { lte: convertedEndTime }
        }
      ]
    };

    // Exclude the current record when updating
    if (excludeId) {
      whereClause.id = { not: excludeId };
    }

    const overlapping = await this.prisma.specialistAvailableTime.findFirst({
      where: whereClause
    });

    return !!overlapping;
  }

  async create(dto: CreateSpecialistAvailableTimeDto, userId: string) {
    const specialist = await this.prisma.user.findUnique({
      where: { id: dto.specialistId }
    });

    if (!specialist) {
      throw new NotFoundException(`Specialist with ID ${dto.specialistId} not found`);
    }

    // Check for overlapping time slots
    const hasOverlap = await this.checkForOverlap(
      dto.specialistId,
      dto.day,
      dto.startTime,
      dto.endTime
    );

    if (hasOverlap) {
      throw new BadRequestException(
        `Time slot overlaps with an existing availability for ${dto.day}`
      );
    }

    // Optional: check if specialist is a specialist role, but skip for now

    return this.prisma.specialistAvailableTime.create({
      data: {
        specialistId: dto.specialistId,
        startTime: dto.startTime,
        endTime: dto.endTime,
        day: dto.day as any,
        createdById: userId
      }
    });
  }

  async findAll() {
    return this.prisma.specialistAvailableTime.findMany({
      orderBy: { day: 'asc' },
      include: {
        specialist: {
          select: {
            id: true,
            fullName: true
          }
        },
        createdBy: {
          select:{
            id:true,
            fullName:true
          }
        }
      }
    });
  }

  async findOne(id: string) {
    const schedule = await this.prisma.specialistAvailableTime.findUnique({
      where: { id },
      include: {
        specialist: {
          select: {
            id: true,
            fullName: true
          }
        },
        createdBy: {
          select:{
            id:true,
            fullName:true
          }
        }
      }
    });

    if (!schedule) {
      throw new NotFoundException('Specialist available time not found');
    }

    return schedule;
  }

  async findSpecialistAll(specialistId: string) {
    return await this.prisma.specialistAvailableTime.findMany({
      where: { specialistId:specialistId },
      include: {
        specialist: {
          select: {
            id: true,
            fullName: true
          }
        },
        createdBy: {
          select:{
            id:true,
            fullName:true
          }
        }
      }
    });

  }

  async update(id: string, dto: UpdateSpecialistAvailableTimeDto, userId: string) {
    const schedule = await this.prisma.specialistAvailableTime.findUnique({
      where: { id }
    });

    if (!schedule) {
      throw new NotFoundException('Specialist available time not found');
    }

    if (dto.specialistId && dto.specialistId !== schedule.specialistId) {
      const specialist = await this.prisma.user.findUnique({
        where: { id: dto.specialistId }
      });

      if (!specialist) {
        throw new NotFoundException(`Specialist with ID ${dto.specialistId} not found`);
      }
    }

    // Check for overlapping time slots (excluding current record)
    const specialistId = dto.specialistId || schedule.specialistId;
    const day = dto.day || schedule.day;
    const startTime = dto.startTime || schedule.startTime;
    const endTime = dto.endTime || schedule.endTime;

    // Convert stored DateTime back to time string format for comparison
    const getTimeString = (dateTime: Date): string => {
      const dt = new Date(dateTime);
      return `${dt.getHours().toString().padStart(2, '0')}:${dt.getMinutes().toString().padStart(2, '0')}`;
    };

    const dayString = typeof day === 'string' ? day : String(day);
    const startTimeString = typeof startTime === 'string' ? startTime : getTimeString(startTime as unknown as Date);
    const endTimeString = typeof endTime === 'string' ? endTime : getTimeString(endTime as unknown as Date);

    const hasOverlap = await this.checkForOverlap(
      specialistId,
      dayString,
      startTimeString,
      endTimeString,
      id // Pass current ID to exclude
    );

    if (hasOverlap) {
      throw new BadRequestException(
        `Time slot overlaps with an existing availability for ${day}`
      );
    }

    return this.prisma.specialistAvailableTime.update({
      where: { id },
      data: {
        specialistId: dto.specialistId,
        startTime: dto.startTime ? dto.startTime : undefined,
        endTime: dto.endTime ? dto.endTime : undefined,
        day: dto.day as any,
      }
    });
  }

  async delete(id: string) {
    const schedule = await this.prisma.specialistAvailableTime.findUnique({
      where: { id }
    });

    if (!schedule) {
      throw new NotFoundException('Specialist available time not found');
    }

    // No child relations, safe to delete

    return this.prisma.specialistAvailableTime.delete({
      where: { id }
    });
  }

  // Bulk create available times for all days - replaces all existing times for the specialist
  async bulkCreate(dto: BulkCreateSpecialistAvailableTimesDto, userId: string) {
    const specialist = await this.prisma.user.findUnique({
      where: { id: dto.specialistId }
    });

    if (!specialist) {
      throw new NotFoundException(`Specialist with ID ${dto.specialistId} not found`);
    }

    // Check for overlapping time slots within the input data
    const overlaps = this.findOverlappingSlots(dto.availableTimes);
    if (overlaps.length > 0) {
      throw new BadRequestException(
        `Time slot overlaps detected: ${overlaps.join(', ')}`
      );
    }

    // Delete all existing available times for this specialist
    await this.prisma.specialistAvailableTime.deleteMany({
      where: { specialistId: dto.specialistId }
    });

    // Create all new available times
    const createData = dto.availableTimes.map((time) => ({
      specialistId: dto.specialistId,
      startTime: time.startTime,
      endTime: time.endTime,
      day: time.day as any,
      createdById: userId
    }));

    return this.prisma.specialistAvailableTime.createMany({
      data: createData
    });
  }

  // Find overlapping slots within the provided available times
  private findOverlappingSlots(
    availableTimes: { day: string; startTime: string; endTime: string }[]
  ): string[] {
    const overlaps: string[] = [];

    for (let i = 0; i < availableTimes.length; i++) {
      for (let j = i + 1; j < availableTimes.length; j++) {
        const slot1 = availableTimes[i];
        const slot2 = availableTimes[j];

        // Only check overlap if same day
        if (slot1.day === slot2.day) {
          const start1 = slot1.startTime;
          const end1 = slot1.endTime;
          const start2 = slot2.startTime;
          const end2 = slot2.endTime;

          // Check if slots overlap
          const isOverlapping = (
            (start1 < end2 && end1 > start2) || // slot1 overlaps with slot2
            (start2 < end1 && end2 > start1)    // slot2 overlaps with slot1
          );

          if (isOverlapping) {
            overlaps.push(`${slot1.day}: ${start1}-${end1} overlaps with ${start2}-${end2}`);
          }
        }
      }
    }

    return overlaps;
  }
}