import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRegionDto } from './dto/create-region.dto';
import { UpdateRegionDto } from './dto/update-region.dto';

@Injectable()
export class RegionsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateRegionDto, userId: string) {
    const existing = await this.prisma.region.findFirst({
      where: { name: dto.name }
    });

    if (existing) {
      throw new BadRequestException('Region name already exists');
    }

    return this.prisma.region.create({
      data: {
        name: dto.name,
        createdById: userId
      }
    });
  }

  async findAll() {
    return this.prisma.region.findMany({
      orderBy: { name: 'asc' },
      include: {
        createdBy: {
          select:{
            id:true,
            fullName:true
          }
        },
        healthCareBranchs: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });
  }

  async findOne(id: string) {
    const region = await this.prisma.region.findUnique({
      where: { id },
      include: {
        createdBy: {
          select:{
            id:true,
            fullName:true
          }
        },
        healthCareBranchs: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    if (!region) {
      throw new NotFoundException('Region not found');
    }

    return region;
  }

  async update(id: string, dto: UpdateRegionDto, userId: string) {
    const region = await this.prisma.region.findUnique({
      where: { id }
    });

    if (!region) {
      throw new NotFoundException('Region not found');
    }

    if (dto.name && dto.name !== region.name) {
      const existing = await this.prisma.region.findFirst({
        where: { name: dto.name }
      });

      if (existing) {
        throw new BadRequestException('Region name already exists');
      }
    }

    return this.prisma.region.update({
      where: { id },
      data: {
        ...dto,
        updateById: userId
      }
    });
  }

  async delete(id: string) {
    const region = await this.prisma.region.findUnique({
      where: { id },
      include: {
        healthCareBranchs: true,
        patients: true
      }
    });

    if (!region) {
      throw new NotFoundException('Region not found');
    }

    if (region.healthCareBranchs.length > 0 || region.patients.length > 0) {
      throw new BadRequestException('Cannot delete region with associated branches or patients');
    }

    return this.prisma.region.delete({
      where: { id }
    });
  }
}