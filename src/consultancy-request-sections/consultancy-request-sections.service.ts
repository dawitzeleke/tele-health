import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateConsultancyRequestSectionDto } from './dto/create-consultancy-request-section.dto';
import { UpdateConsultancyRequestSectionDto } from './dto/update-consultancy-request-section.dto';

@Injectable()
export class ConsultancyRequestSectionsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateConsultancyRequestSectionDto, userId: string) {
    const existing = await this.prisma.consultancyRequestSections.findUnique({
      where: { name: dto.name }
    });

    if (existing) {
      throw new BadRequestException('Consultancy request section name already exists');
    }

    return this.prisma.consultancyRequestSections.create({
      data: {
        name: dto.name,
        order: dto.order ?? 0,
        status: dto.status ?? true,
        createdById: userId
      }
    });
  }

  async findAll() {
    return this.prisma.consultancyRequestSections.findMany({
      orderBy: { order: 'asc' },
      include: {
        createdBy: {
          select:{
            id:true,
            fullName:true
          }
        },
        consultancyServiceSectionForms: true
      }
    });
  }

  async findOne(id: string) {
    const section = await this.prisma.consultancyRequestSections.findUnique({
      where: { id },
      include: {
        createdBy: {
          select:{
            id:true,
            fullName:true
          }
        },
        consultancyServiceSectionForms: true
      }
    });

    if (!section) {
      throw new NotFoundException('Consultancy request section not found');
    }

    return section;
  }

  async update(id: string, dto: UpdateConsultancyRequestSectionDto, userId: string) {
    const section = await this.prisma.consultancyRequestSections.findUnique({
      where: { id }
    });

    if (!section) {
      throw new NotFoundException('Consultancy request section not found');
    }

    if (dto.name && dto.name !== section.name) {
      const existing = await this.prisma.consultancyRequestSections.findUnique({
        where: { name: dto.name }
      });

      if (existing) {
        throw new BadRequestException('Consultancy request section name already exists');
      }
    }

    return this.prisma.consultancyRequestSections.update({
      where: { id },
      data: {
        ...dto
      }
    });
  }

  async delete(id: string) {
    const section = await this.prisma.consultancyRequestSections.findUnique({
      where: { id },
      include: {
        consultancyServiceSectionForms: true
      }
    });

    if (!section) {
      throw new NotFoundException('Consultancy request section not found');
    }

    if (section.consultancyServiceSectionForms.length > 0) {
      throw new BadRequestException('Cannot delete section with associated forms');
    }

    return this.prisma.consultancyRequestSections.delete({
      where: { id }
    });
  }
}