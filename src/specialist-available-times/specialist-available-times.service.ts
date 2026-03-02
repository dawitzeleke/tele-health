import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSpecialistAvailableTimeDto } from './dto/create-specialist-available-time.dto';
import { UpdateSpecialistAvailableTimeDto } from './dto/update-specialist-available-time.dto';

@Injectable()
export class SpecialistAvailableTimesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateSpecialistAvailableTimeDto, userId: string) {
    const specialist = await this.prisma.user.findUnique({
      where: { id: dto.specialistId }
    });

    if (!specialist) {
      throw new NotFoundException(`Specialist with ID ${dto.specialistId} not found`);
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
        createdBy: true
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
        createdBy: true
      }
    });

    if (!schedule) {
      throw new NotFoundException('Specialist available time not found');
    }

    return schedule;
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

    return this.prisma.specialistAvailableTime.update({
      where: { id },
      data: {
        specialistId: dto.specialistId,
        startTime: dto.startTime,
        endTime: dto.endTime,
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
}