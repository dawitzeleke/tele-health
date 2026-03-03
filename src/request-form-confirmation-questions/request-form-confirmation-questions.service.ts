import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRequestFormConfirmationQuestionDto } from './dto/create-request-form-confirmation-question.dto';
import { UpdateRequestFormConfirmationQuestionDto } from './dto/update-request-form-confirmation-question.dto';

@Injectable()
export class RequestFormConfirmationQuestionsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateRequestFormConfirmationQuestionDto, userId: string) {
    const existing = await this.prisma.requestFormConfirmationQuestion.findUnique({
      where: { question: dto.question }
    });

    if (existing) {
      throw new BadRequestException('Confirmation question already exists');
    }

    return this.prisma.requestFormConfirmationQuestion.create({
      data: {
        question: dto.question,
        status: dto.status ?? true,
        createdById: userId
      }
    });
  }

  async findAll() {
    return this.prisma.requestFormConfirmationQuestion.findMany({
      orderBy: { question: 'asc' },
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
        },
        consultancyServiceSectionForms:true
      }
    });
  }

  async findOne(id: string) {
    const question = await this.prisma.requestFormConfirmationQuestion.findUnique({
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

    if (!question) {
      throw new NotFoundException('Request form confirmation question not found');
    }

    return question;
  }

  async update(id: string, dto: UpdateRequestFormConfirmationQuestionDto, userId: string) {
    const questionRecord = await this.prisma.requestFormConfirmationQuestion.findUnique({
      where: { id },
      include:{
        consultancyRequestFormQuestionConfirmations:true
      }
      
    });

    if (!questionRecord) {
      throw new NotFoundException('Request form confirmation question not found');
    }

    if (dto.question && dto.question !== questionRecord.question) {
      const existing = await this.prisma.requestFormConfirmationQuestion.findUnique({
        where: { question: dto.question }
      });

      if (existing) {
        throw new BadRequestException('Confirmation question already exists');
      }
    }

    if ( questionRecord.consultancyRequestFormQuestionConfirmations.length > 0 ) {
      throw new BadRequestException('Cannot delete question with associated forms');
    }

    return this.prisma.requestFormConfirmationQuestion.update({
      where: { id },
      data: {
        ...dto
      }
    });
  }

  async delete(id: string) {
    const questionRecord = await this.prisma.requestFormConfirmationQuestion.findUnique({
      where: { id },
      include: {
        users: true,
        consultancyServiceSectionForms: true,
        consultancyRequestFormQuestionConfirmations:true
      }
    });

    if (!questionRecord) {
      throw new NotFoundException('Request form confirmation question not found');
    }

    if ( questionRecord.consultancyServiceSectionForms.length > 0 || questionRecord.consultancyRequestFormQuestionConfirmations.length > 0) {
      throw new BadRequestException('Cannot delete question with associated users or forms');
    }

    return this.prisma.requestFormConfirmationQuestion.delete({
      where: { id }
    });
  }
}