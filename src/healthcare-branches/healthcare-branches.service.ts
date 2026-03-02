import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateHealthcareBranchDto } from './dto/create-healthcare-branch.dto';
import { UpdateHealthcareBranchDto } from './dto/update-healthcare-branch.dto';

@Injectable()
export class HealthcareBranchesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateHealthcareBranchDto, userId: string) {
    const region = await this.prisma.region.findUnique({
      where: { id: dto.regionId }
    });

    if (!region) {
      throw new NotFoundException(`Region with ID ${dto.regionId} not found`);
    }

    const existing = await this.prisma.healthCareBranchs.findFirst({
      where: { 
        name: dto.name,
        regionId: dto.regionId 
      }
    });

    if (existing) {
      throw new BadRequestException('Healthcare branch name already exists in this region');
    }

    return this.prisma.healthCareBranchs.create({
      data: {
        name: dto.name,
        regionId: dto.regionId,
        createdById: userId
      }
    });
  }

  async findAll() {
    return this.prisma.healthCareBranchs.findMany({
      orderBy: { name: 'asc' },
      include: {
        region: {
          select:{
            id:true,
            name:true
          }
        },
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
    const branch = await this.prisma.healthCareBranchs.findUnique({
      where: { id },
      include: {
        region: {
          select:{
            id:true,
            name:true
          }
        },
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

    if (!branch) {
      throw new NotFoundException('Healthcare branch not found');
    }

    return branch;
  }

  async update(id: string, dto: UpdateHealthcareBranchDto, userId: string) {
    const branch = await this.prisma.healthCareBranchs.findUnique({
      where: { id }
    });

    if (!branch) {
      throw new NotFoundException('Healthcare branch not found');
    }

    if (dto.name && dto.name !== branch.name) {
      const existing = await this.prisma.healthCareBranchs.findFirst({
        where: { 
          name: dto.name,
          regionId: branch.regionId 
        }
      });

      if (existing) {
        throw new BadRequestException('Healthcare branch name already exists in this region');
      }
    }

    if (dto.regionId && dto.regionId !== branch.regionId) {
      const region = await this.prisma.region.findUnique({
        where: { id: dto.regionId }
      });

      if (!region) {
        throw new NotFoundException(`Region with ID ${dto.regionId} not found`);
      }

      // Check dupe in new region
      const existingInNewRegion = await this.prisma.healthCareBranchs.findFirst({
        where: { 
          name: branch.name,
          regionId: dto.regionId 
        }
      });

      if (existingInNewRegion) {
        throw new BadRequestException('Branch name already exists in the new region');
      }
    }

    return this.prisma.healthCareBranchs.update({
      where: { id },
      data: {
        ...dto,
        updateById: userId
      }
    });
  }

  async delete(id: string) {
    const branch = await this.prisma.healthCareBranchs.findUnique({
      where: { id },
      include: {
        patients: true,
        consultancyRequests: true,
        users: true
      }
    });

    if (!branch) {
      throw new NotFoundException('Healthcare branch not found');
    }

    if (branch.patients.length > 0 || branch.consultancyRequests.length > 0 || branch.users.length > 0) {
      throw new BadRequestException('Cannot delete branch with associated patients, requests, or users');
    }

    return this.prisma.healthCareBranchs.delete({
      where: { id }
    });
  }
}