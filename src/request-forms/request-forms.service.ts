import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRequestFormDto } from './dto/create-request-form.dto';
import { UpdateRequestFormDto } from './dto/update-request-form.dto';

@Injectable()
export class RequestFormsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateRequestFormDto, userId: string) {
    const existing = await this.prisma.requestForm.findUnique({
      where: { label: dto.label }
    });

    if (existing) {
      throw new BadRequestException('Request form label already exists');
    }

    let isHasOption=false;

    if(dto.fieldType === 'Select' || dto.fieldType === 'Radio' || dto.fieldType === 'CheckBox' || dto.fieldType === 'MultiSelect')
    {
      if(!dto.options || dto.options.length < 2)
      {
        throw new BadRequestException('Atleast two options are required for Select, Radio, CheckBox, and MultiSelect field types');
      }
      const optionNames = dto.options.map((opt) => opt.optionName);
      if (new Set(optionNames).size !== optionNames.length) {
        throw new BadRequestException('Duplicate options are not allowed');
      }
      isHasOption=true;
    }

    return this.prisma.$transaction(async (tx) => {
      const form = await tx.requestForm.create({
        data: {
          label: dto.label,
          fieldType: dto.fieldType as any,
          status: dto.status ?? true,
          createdById: userId
        }
      });

      if (isHasOption && dto.options && dto.options.length > 0) {
        await tx.requestFormOptions.createMany({
          data: dto.options.map((opt) => ({
            optionName: opt.optionName,
            requestFormId: form.id,
            status: opt.status ?? true,
            createdById: userId,
          })),
        });
      }

      return form;
    });
  }

  async findAll() {
    return this.prisma.requestForm.findMany({
      orderBy: { label: 'asc' },
      include: {
        createdBy: {
          select:{
            id:true,
            fullName:true
          }
        },
        requestFormOptions: {
          include: {
            createdBy: {
              select:{
                id:true,
                fullName:true
              }
            }
          }
        },
      }
    });
  }

  async findOne(id: string) {
    const form = await this.prisma.requestForm.findUnique({
      where: { id },
      include: {
        createdBy: {
          select:{
            id:true,
            fullName:true
          }
        },
        requestFormOptions: true,
        consultancyServiceSectionForms: true
      }
    });

    if (!form) {
      throw new NotFoundException('Request form not found');
    }

    return form;
  }

  async update(id: string, dto: UpdateRequestFormDto, userId: string) {
    const form = await this.prisma.requestForm.findUnique({
      where: { id },
      include:{
        consultancyServiceSectionForms:{
          include:{
            consultancyRequestFormDatas:true
          }
        }
      }
    });

    if (!form) {
      throw new NotFoundException('Request form not found');
    }

    const isUsed = form?.consultancyServiceSectionForms.some(
      form => form.consultancyRequestFormDatas.length > 0
    );

    if (isUsed) {
      throw new BadRequestException('This form is already used in request form data.');
    }

    if (dto.label && dto.label !== form.label) {
      const existing = await this.prisma.requestForm.findUnique({
        where: { label: dto.label }
      });

      if (existing) {
        throw new BadRequestException('Request form label already exists');
      }
    }

    let isHasOption=false;

    if(dto.fieldType === 'Select' || dto.fieldType === 'Radio' || dto.fieldType === 'CheckBox' || dto.fieldType === 'MultiSelect')
    {
      if(!dto.options || dto.options.length < 2)
      {
        throw new BadRequestException('Atleast two options are required for Select, Radio, CheckBox, and MultiSelect field types');
      }
      const optionNames = dto.options.map((opt) => opt.optionName);
      if (new Set(optionNames).size !== optionNames.length) {
        throw new BadRequestException('Duplicate options are not allowed');
      }

      isHasOption=true;
    }

     return this.prisma.$transaction(async (tx) => {

      tx.requestFormOptions.deleteMany({
        where: { requestFormId: id }
      });

      this.prisma.requestForm.update({
        where: { id },
        data: {
          label: dto.label,
          fieldType: dto.fieldType as any,
          status: dto.status
        }
      });

      if (isHasOption && dto.options && dto.options.length > 0) {
        await tx.requestFormOptions.createMany({
          data: dto.options.map((opt) => ({
            optionName: opt.optionName,
            requestFormId: form.id,
            status: opt.status ?? true,
            createdById: userId,
          })),
        });
      }

      return form;
    });

    
  }

  async delete(id: string) {
    const form = await this.prisma.requestForm.findUnique({
      where: { id },
      include: {
        users: true,
        requestFormOptions: true,
        consultancyServiceSectionForms: true
      }
    });

    if (!form) {
      throw new NotFoundException('Request form not found');
    }

    if (form.users.length > 0 || form.consultancyServiceSectionForms.length > 0) {
      throw new BadRequestException('Cannot delete form with associated users, options, or section forms');
    }

    await this.prisma.requestFormOptions.deleteMany({
        where: { requestFormId: id }
      });

    return this.prisma.requestForm.delete({
      where: { id }
    });
  }

  async updateOptionStatus(optionId: string, dto: { status: boolean }, userId: string) {
    const option = await this.prisma.requestFormOptions.findUnique({
      where: { id: optionId }
    });

    if (!option) {
      throw new NotFoundException('Request form option not found');
    }

    return this.prisma.requestFormOptions.update({
      where: { id: optionId },
      data: { status: dto.status }
    });
  }

  
}