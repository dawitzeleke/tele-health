import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInvestigationDto } from './dto/create-investigation.dto';
import { UpdateInvestigationDto } from './dto/update-investigation.dto';

@Injectable()
export class InvestigationsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateInvestigationDto, userId: string) {
    if (dto.parentInvestigationId) {
      const parent = await this.prisma.investigations.findUnique({
        where: { id: dto.parentInvestigationId }
      });

      if (!parent) {
        throw new NotFoundException(`Parent investigation not found`);
      }

      if (parent.isLastForm) {
        throw new BadRequestException('Parent investigation is marked as last form, cannot have children');
      }
    }

    const existing = await this.prisma.investigations.findUnique({
      where: { name: dto.name }
    });

    if (existing) {
      throw new BadRequestException('Investigation name already exists');
    }

    return this.prisma.investigations.create({
      data: {
        name: dto.name,
        parentInvestgationId: dto.parentInvestigationId || null,
        isLastForm: dto.isLastForm,
        status: dto.status ?? true,
        createdById: userId
      }
    });
  }

  async findAll() {
    return this.prisma.investigations.findMany({
      orderBy: { name: 'asc' },
      include: {
        createdBy: {
          select:{
            id:true,
            fullName:true
          }
        },
        parentInvestgation: true,
        investigations: true,
        consultancyRequestInvestigations: true
      }
    });
  }

  async findOne(id: string) {
    const investigation = await this.prisma.investigations.findUnique({
      where: { id },
      include: {
        createdBy: {
          select:{
            id:true,
            fullName:true
          }
        },
        parentInvestgation: true,
        investigations: true,
        consultancyRequestInvestigations: true
      }
    });

    if (!investigation) {
      throw new NotFoundException('Investigation not found');
    }

    return investigation;
  }

  async update(id: string, dto: UpdateInvestigationDto, userId: string) {
    const investigation = await this.prisma.investigations.findUnique({
      where: { id },
      include: {
        investigations: {
          select: { id: true }
        },
        consultancyRequestInvestigations:true
      }
    });

    if (!investigation) {
      throw new NotFoundException('Investigation not found');
    }

    if(investigation.consultancyRequestInvestigations.length > 0)
    {
      throw new NotFoundException('This investigation is already used in some request');
    }

    if (dto.name && dto.name !== investigation.name) {
      const existing = await this.prisma.investigations.findUnique({
        where: { name: dto.name }
      });

      if (existing) {
        throw new BadRequestException('Investigation name already exists');
      }
    }

    if (dto.parentInvestigationId && dto.parentInvestigationId !== investigation.parentInvestgationId) {
      const parent = await this.prisma.investigations.findUnique({
        where: { id: dto.parentInvestigationId }
      });

      if (!parent) {
        throw new NotFoundException(`Parent investigation not found`);
      }

      if (parent.isLastForm) {
        throw new BadRequestException('Parent investigation is marked as last form, cannot have children');
      }
    }

    if (dto.isLastForm !== undefined && !dto.isLastForm && investigation.investigations.length > 0) {
      throw new BadRequestException('Cannot set isLastForm to false if children exist');
    }

    return this.prisma.investigations.update({
      where: { id },
      data: {
        ...dto
      }
    });
  }

  async delete(id: string) {
    const investigation = await this.prisma.investigations.findUnique({
      where: { id },
      include: {
        investigations: true,
        consultancyRequestInvestigations: true
      }
    });

    if (!investigation) {
      throw new NotFoundException('Investigation not found');
    }

    if (investigation.investigations.length > 0 || investigation.consultancyRequestInvestigations.length > 0) {
      throw new BadRequestException('Cannot delete investigation with children or associated requests');
    }

    return this.prisma.investigations.delete({
      where: { id }
    });
  }
}