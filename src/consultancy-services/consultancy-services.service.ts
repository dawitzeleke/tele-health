import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateConsultancyServiceDto } from './dto/create-consultancy-service.dto';
import { UpdateConsultancyServiceDto } from './dto/update-consultancy-service.dto';

@Injectable()
export class ConsultancyServicesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateConsultancyServiceDto, userId: string) {
    const existing = await this.prisma.consultancyServices.findUnique({
      where: { name: dto.name }
    });

    if (existing) {
      throw new BadRequestException('Consultancy service name already exists');
    }

    return this.prisma.consultancyServices.create({
      data: {
        name: dto.name,
        description: dto.description,
        proficiency: dto.proficiency,
        status: dto.status ?? true,
        createdById: userId
      }
    });
  }

  async findAll() {
    return this.prisma.consultancyServices.findMany({
      orderBy: { name: 'asc' },
      include: {
        createdBy: {
          select:{
            id:true,
            fullName:true
          }
        },
        users: {
          select: {
            id: true,
            fullName: true
          }
        }
      }
    });
  }

  async findOne(id: string) {
    const service = await this.prisma.consultancyServices.findUnique({
      where: { id },
      include: {
        createdBy: {
          select:{
            id:true,
            fullName:true
          }
        },
        users: {
          select: {
            id: true,
            fullName: true
          }
        }
      }
    });

    if (!service) {
      throw new NotFoundException('Consultancy service not found');
    }

    return service;
  }

  async update(id: string, dto: UpdateConsultancyServiceDto, userId: string) {
    const service = await this.prisma.consultancyServices.findUnique({
      where: { id },
      include:{
        consultancyRequests:true,
      }
    });

    if (!service) {
      throw new NotFoundException('Consultancy service not found');
    }

    if(service.consultancyRequests.length > 0)
    {
      throw new NotFoundException('This consultancy services is already used in some requests');
    }

    if (dto.name && dto.name !== service.name) {
      const existing = await this.prisma.consultancyServices.findUnique({
        where: { name: dto.name }
      });

      if (existing) {
        throw new BadRequestException('Consultancy service name already exists');
      }
    }

    return this.prisma.consultancyServices.update({
      where: { id },
      data: {
        ...dto
      }
    });
  }

  async delete(id: string) {
    const service = await this.prisma.consultancyServices.findUnique({
      where: { id },
      include: {
        users: {
          select:{
            id:true,
            fullName:true
          }
        },
        consultancyRequests: true,
        consultancyServiceSectionForms: true,
        viprequests: true
      }
    });

    if (!service) {
      throw new NotFoundException('Consultancy service not found');
    }

    if (service.users.length > 0 || service.consultancyRequests.length > 0 || service.consultancyServiceSectionForms.length > 0 || service.viprequests.length > 0) {
      throw new BadRequestException('Cannot delete service with associated users, requests, forms, or VIP requests');
    }

    return this.prisma.consultancyServices.delete({
      where: { id }
    });
  }
}