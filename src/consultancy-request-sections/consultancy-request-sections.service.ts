import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateConsultancyRequestSectionDto } from './dto/create-consultancy-request-section.dto';
import { UpdateConsultancyRequestSectionDto } from './dto/update-consultancy-request-section.dto';
import { CreateConsultancyServiceSectionFormDto } from './dto/create-consultancy-service-section-form.dto';
import { UpdateConsultancyServiceSectionFormDto } from './dto/update-consultancy-service-section-form.dto';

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
      where: { id },
      include:{
        consultancyServiceSectionForms:{
          include:{
            consultancyRequestFormDatas:true
          }
        }
      }
    });

    if (!section) {
      throw new NotFoundException('Consultancy request section not found');
    }

    const isUsed = section?.consultancyServiceSectionForms.some(
      form => form.consultancyRequestFormDatas.length > 0
    );

    if (isUsed) {
      throw new BadRequestException('This section is already used in request form data.');
    }

    return this.prisma.consultancyRequestSections.update({
      where: { id },
      data: dto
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

  async createServiceSectionForm(sectionId: string, dto: CreateConsultancyServiceSectionFormDto, userId: string) {
    const section = await this.prisma.consultancyRequestSections.findUnique({
      where: { id: sectionId }
    });

    if (!section) {
      throw new NotFoundException('Consultancy request section not found');
    }

    const service = await this.prisma.consultancyServices.findUnique({
      where: { id: dto.consultancyServiceId }
    });

    if (!service) {
      throw new BadRequestException('Consultancy service not found');
    }

    const form = await this.prisma.requestForm.findUnique({
      where: { id: dto.formId }
    });

    if (!form) {
      throw new BadRequestException('Request form not found');
    }

    if (dto.confirmationQuestionId) {
      const confirmation = await this.prisma.requestFormConfirmationQuestion.findUnique({
        where: { id: dto.confirmationQuestionId }
      });

      if (!confirmation) {
        throw new BadRequestException('Confirmation question not found');
      }
    }

    const existing = await this.prisma.consultancyServiceSectionForms.findFirst({
      where: {
        sectionId,
        consultancyServiceId: dto.consultancyServiceId,
        formId: dto.formId
      }
    });

    if (existing) {
      throw new BadRequestException('Service section form already exists for this combination');
    }

    return this.prisma.consultancyServiceSectionForms.create({
      data: {
        sectionId,
        formId: dto.formId,
        consultancyServiceId: dto.consultancyServiceId,
        confirmationQuestionId: dto.confirmationQuestionId,
        order: dto.order ?? 1,
        status: dto.status ?? true,
        isRequired: dto.isRequired ?? true,
        createdById: userId
      },
      include: {
        section: {
          select: { id: true, name: true }
        },
        form: {
          select: { id: true, label: true }
        },
        consultancyService: {
          select: { id: true, name: true }
        },
        confirmationForm: true,
        createdBy: {
          select: { id: true, fullName: true }
        }
      }
    });
  }

  async updateServiceSectionForm(id: string, dto: UpdateConsultancyServiceSectionFormDto) {
    const form = await this.prisma.consultancyServiceSectionForms.findUnique({
      where: { id }
    });

    if (!form) {
      throw new NotFoundException('Consultancy service section form not found');
    }

    return this.prisma.consultancyServiceSectionForms.update({
      where: { id },
      data: dto,
      include: {
        section: {
          select: { id: true, name: true }
        },
        form: {
          select: { id: true, label: true }
        },
        consultancyService: {
          select: { id: true, name: true }
        },
        confirmationForm: true,
        createdBy: {
          select: { id: true, fullName: true }
        }
      }
    });
  }

  async deleteServiceSectionForm(id: string) {
    const form = await this.prisma.consultancyServiceSectionForms.findUnique({
      where: { id },
      include: {
        consultancyRequestFormDatas: true
      }
    });

    if (!form) {
      throw new NotFoundException('Consultancy service section form not found');
    }

    if (form.consultancyRequestFormDatas.length > 0) {
      throw new BadRequestException('Cannot delete form with associated request data');
    }

    return this.prisma.consultancyServiceSectionForms.delete({
      where: { id }
    });
  }

  async getServiceSectionForms(sectionId: string, consultancyServiceId: string) {
    const section = await this.prisma.consultancyRequestSections.findUnique({
      where: { id: sectionId }
    });

    if (!section) {
      throw new NotFoundException('Consultancy request section not found');
    }

    const serviceForms = await this.prisma.consultancyServiceSectionForms.findMany({
      where: {
        sectionId,
        consultancyServiceId,
        status:true
      },
      orderBy: { order: 'asc' },
      include: {
        form: {
          include: {
            requestFormOptions: true
          }
        },
        confirmationForm: true
      }
    });

    const groups = new Map<string | null, any[]>();

    for (const sf of serviceForms) {
      const key = sf.confirmationQuestionId || null;
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push({
        id:sf.id,
        label: sf.form.label,
        fieldType: sf.form.fieldType,
        options: sf.form.requestFormOptions.map((o: any) => o.optionName),
        isRequired: sf.isRequired,
        status: sf.status,
        order: sf.order
      });
    }

    const result: any[] = [];
    for (const [key, forms] of groups.entries()) {
      result.push({
        confirmationQuestion: key ? { question: (serviceForms.find(sf => sf.confirmationQuestionId === key)?.confirmationForm as any)?.question } : null,
        forms
      });
    }

    return result.sort((a, b) => (a.confirmationQuestion ? 1 : 0) - (b.confirmationQuestion ? 1 : 0));
  }
}