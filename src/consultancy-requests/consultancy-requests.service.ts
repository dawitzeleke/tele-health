import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateConsultancyRequestDto } from './dto/create-consultancy-request.dto';
import { CreateConsultancyRequestSectionFormDataDto } from './dto/create-consultancy-request-section-form-data.dto';
import { CompleteConsultancyRequestDto } from './dto/complete-consultancy-request.dto';
import { CreateConsultancyRequestInvestigationDto } from './dto/create-consultancy-request-investigation.dto';
import { BulkCreateInvestigationsDto } from './dto/bulk-create-investigations.dto';
import { UpdateConsultancyRequestInvestigationDto } from './dto/update-consultancy-request-investigation.dto';
import { SubmitConsultancyRequestInvestigationResultDto } from './dto/submit-consultancy-request-investigation-result.dto';

@Injectable()
export class ConsultancyRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateConsultancyRequestDto, user: any) {
    if (!user.branchId) {
      throw new BadRequestException('You are not assigned to any branch');
    }

    const patient = await this.prisma.patients.findUnique({
      where: { id: dto.patientId }
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    const consultancyService = await this.prisma.consultancyServices.findUnique({
      where: { id: dto.consultancyServiceId }
    });

    if (!consultancyService) {
      throw new NotFoundException('Consultancy service not found');
    }

    const duplicatedRequest=await this.prisma.consultancyRequests.findFirst({
      where:{
        patientId:dto.patientId,
        consultancyServiceId:dto.consultancyServiceId,
        NOT:{
          requestStatus:"Completed",
        },
        createdById:user.id
      }
    });


    if (duplicatedRequest) {
      throw new NotFoundException('You have already created a request for this service and patient, which is not completed yet!');
    }
    

    return this.prisma.consultancyRequests.create({
      data: {
        patientId: dto.patientId,
        consultancyServiceId: dto.consultancyServiceId,
        branchId: user.branchId,
        createdById: user.id
      },
      include: {
        patient: true,
        branch: {
          select:{
            id:true,
            name:true
          }
        },
        consultancyService: {
          select:{
            id:true,
            name:true
          }
        },
        specialistAssignedTo: {
          select:{
            id:true,
            fullName:true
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

  async findAll(params: { page: number; limit: number; search?: string }) {
    const { page, limit, search } = params;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (search) {
      where.OR = [
        { patient: { firstName: { contains: search, mode: 'insensitive' },
                      middleName: { contains: search, mode: 'insensitive' },
                      lastName: { contains: search, mode: 'insensitive' },
                   phoneNumber: { contains: search, mode: 'insensitive' } } },
        { consultancyService: { name: { contains: search, mode: 'insensitive' } } },
        { branch: { name: { contains: search, mode: 'insensitive' } } },
        { specialistAssignedTo: { fullName: { contains: search, mode: 'insensitive' } } },
        { createdBy: { fullName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.consultancyRequests.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          patient: true,
          branch: true,
          consultancyService: true,
          specialistAssignedTo: {
            select:{
              id:true,
              fullName:true
            }
          },
          createdBy: {
            select:{
              id:true,
              fullName:true
            }
          }
        }
      }),
      this.prisma.consultancyRequests.count({ where }),
    ]);

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string) {
    const request = await this.prisma.consultancyRequests.findUnique({
      where: { id },
      include: {
        patient: true,
        branch: true,
        consultancyService: true,
        specialistAssignedTo: {
          select:{
            id:true,
            fullName:true
          }
        },
        createdBy: {
          select:{
            id:true,
            fullName:true
          }
        },
        consultancyRequestFormDatas: {
          include: {
            sectionForm: {
              include: {
                form: {
                  select: {
                    id: true,
                    label: true,
                    fieldType: true
                  }
                }
              }
            }
          }
        },
        consultancyRequestInvestigations: true
      }
    });

    if (!request) {
      throw new NotFoundException('Consultancy request not found');
    }

    

    const flattenedFormData = request.consultancyRequestFormDatas.map((fd) => {
      let value = fd.formData || null;
      try {
        value = fd.formData ? JSON.parse(fd.formData) : null;
      } catch (err) {
        // Not JSON, keep as string
      }
      return {
        label: fd.sectionForm.form.label,
        order:fd.sectionForm.order,
        sectionId:fd.sectionForm.sectionId,
        value,
      };
    });

    const { consultancyRequestFormDatas, ...rest } = request;
    return {
      ...rest,
      flattenedFormData,
    };
  }

 
  async delete(id: string,user: any) {
    const request = await this.prisma.consultancyRequests.findUnique({
      where: { id },
      include: {
        consultancyRequestFormDatas: true,
        consultancyRequestInvestigations: true
      }
    });

    if (!request) {
      throw new NotFoundException('Consultancy request not found');
    }

    if (request.createdById !== user.id) {
      throw new BadRequestException('This request is not created by you!');
    }

    if (request.requestStatus != "Created") {
      throw new BadRequestException('You can not delete this submitted request!');
    }

    if ( request.consultancyRequestInvestigations.length > 0) {
      throw new BadRequestException('Cannot delete request with form data or investigations');
    }

    await this.prisma.consultancyRequestFormData.deleteMany({
      where:{
        consultancyRequestId:id
      }
    })

    return this.prisma.consultancyRequests.delete({
      where: { id }
    });
  }

  async createSectionFormData(
    consultancyRequestId: string,
    sectionId: string,
    dto: CreateConsultancyRequestSectionFormDataDto,
    user: any,
  ) {
    const consultancyRequest = await this.prisma.consultancyRequests.findUnique({
      where: { id: consultancyRequestId },
      include: {
        branch: true,
        consultancyService: true,
      },
    });

    if (!consultancyRequest) {
      throw new NotFoundException('Consultancy request not found');
    }

    if (consultancyRequest.branchId !== user.branchId) {
      throw new BadRequestException('Not authorized for this branch');
    }

    if (consultancyRequest.createdById !== user.id) {
      throw new BadRequestException('This request is not created by you!');
    }

    if (consultancyRequest.requestStatus != "Created") {
      throw new BadRequestException('You can not update this submitted request!');
    }

    const section = await this.prisma.consultancyRequestSections.findUnique({
      where: { id: sectionId },
    });

    if (!section) {
      throw new NotFoundException('Section not found');
    }

    const sectionForms = await this.prisma.consultancyServiceSectionForms.findMany({
      where: {
        sectionId,
        consultancyServiceId: consultancyRequest.consultancyServiceId,
      },
      include: {
        form: {
          select: {
            id: true,
            label: true,
            fieldType: true,
          },
          include: {
            requestFormOptions: {
              select: {
                optionName: true,
              },
            },
          },
        },
        confirmationForm: true,
      },
    });

    const formDataMap = new Map(Object.entries(dto.formData));

    for (const sectionForm of sectionForms) {
      const formId = sectionForm.form.id;
      const value = formDataMap.get(formId.toString());

      if (sectionForm.confirmationQuestionId) {
        const confirmationKey = sectionForm.confirmationQuestionId.toString();
        const confirmationValue = formDataMap.get(confirmationKey);
        if (confirmationValue !== true) {
          continue;
        }
      }

      if (sectionForm.isRequired && (!value || (Array.isArray(value) && value.length === 0) || value === '')) {
        throw new BadRequestException(`Required field ${sectionForm.form.label} is missing or empty`);
      }

      if (value) {
        const fieldType = sectionForm.form.fieldType;
        if (['Select', 'Radio', 'CheckBox', 'MultiSelect'].includes(fieldType)) {
          const options = sectionForm.form.requestFormOptions.map((o: any) => o.optionName);
          if (Array.isArray(value)) {
            for (const v of value) {
              if (!options.includes(v)) {
                throw new BadRequestException(`Invalid option '${v}' for field ${sectionForm.form.label}`);
              }
            }
          } else if (!options.includes(value)) {
            throw new BadRequestException(`Invalid option '${value}' for field ${sectionForm.form.label}`);
          }
        }
      }
    }

    const formDatasData = sectionForms.map((sectionForm) => ({
      consultancyRequestId,
      sectionFormId: sectionForm.id,
      formData: JSON.stringify(formDataMap.get(sectionForm.form.id.toString()) || null),
    }));

    await this.prisma.consultancyRequestFormData.deleteMany({
      where:{
        consultancyRequestId:consultancyRequestId
      }
    })

    await this.prisma.consultancyRequestFormData.createMany({
      data: formDatasData
    });

    const confirmedConfirmationsData = sectionForms
      .filter((sectionForm) => {
        if (!sectionForm.confirmationQuestionId) return false;
        const confirmationKey = sectionForm.confirmationQuestionId.toString();
        const confirmationValue = formDataMap.get(confirmationKey);
        return confirmationValue === true;
      })
      .map((sectionForm) => ({
        consultancyRequestId,
        confirmationQuestionId: sectionForm.confirmationQuestionId!,
      }));

    await this.prisma.consultancyRequestFormQuestionConfirmation.deleteMany({
      where: {
        consultancyRequestId
      }
    });

    await this.prisma.consultancyRequestFormQuestionConfirmation.createMany({
      data: confirmedConfirmationsData
    });
return this.findOne(consultancyRequestId);
}

async submitConsultancyRequest(id: string, user: any) {
  const request = await this.prisma.consultancyRequests.findUnique({
    where: { id },
  });

  if (!request) {
    throw new NotFoundException('Consultancy request not found');
  }

  if (request.createdById !== user.id) {
    throw new BadRequestException('You are not authorized to submit this request');
  }

  if (request.requestStatus !== 'Created') {
    throw new BadRequestException('Request cannot be submitted');
  }

  return this.prisma.consultancyRequests.update({
    where: { id },
    data: { requestStatus: 'Submitted' },
    include: {
      patient: true,
      branch: {
        select: {
          id: true,
          name: true
        }
      },
      consultancyService: {
        select: {
          id: true,
          name: true
        }
      },
      specialistAssignedTo: {
        select: {
          id: true,
          fullName: true
        }
      },
      createdBy: {
        select: {
          id: true,
          fullName: true
        }
      }
    }
  });
}

async acceptConsultancyRequest(id: string, user: any) {
  if (!user.consultancyServiceId) {
    throw new BadRequestException('You are not assigned to any consultancy service');
  }

  const request = await this.prisma.consultancyRequests.findUnique({
    where: { id },
    include: {
      consultancyService: true,
    },
  });

  if (!request) {
    throw new NotFoundException('Consultancy request not found');
  }

  if (request.requestStatus !== 'Submitted') {
    throw new BadRequestException('Request cannot be accepted at this stage');
  }

  if (request.specialistAssignedToId) {
    throw new BadRequestException('Request already assigned to a specialist');
  }

  if (user.consultancyServiceId !== request.consultancyServiceId) {
    throw new BadRequestException('You can only accept requests for your consultancy service');
  }

  return this.prisma.consultancyRequests.update({
    where: { id },
    data: {
      requestStatus: 'Assigned',
      specialistAssignedToId: user.id,
    },
    include: {
      patient: true,
      branch: {
        select: {
          id: true,
          name: true
        }
      },
      consultancyService: {
        select: {
          id: true,
          name: true
        }
      },
      specialistAssignedTo: {
        select: {
          id: true,
          fullName: true
        }
      },
      createdBy: {
        select: {
          id: true,
          fullName: true
        }
      }
    }
  });
}

async completeConsultancyRequest(id: string, dto: CompleteConsultancyRequestDto, user: any) {
  const request = await this.prisma.consultancyRequests.findUnique({
    where: { id },
    include: {
      specialistAssignedTo: true,
    },
  });

  if (!request) {
    throw new NotFoundException('Consultancy request not found');
  }

  if (request.specialistAssignedToId !== user.id) {
    throw new BadRequestException('You are not the assigned specialist');
  }

  if (request.requestStatus !== 'Assigned') {
    throw new BadRequestException('Request cannot be completed at this stage');
  }

  return this.prisma.consultancyRequests.update({
    where: { id },
    data: {
      prescriptionDiagnosis: dto.prescriptionDiagnosis,
      prescriptionRecommendation: dto.prescriptionRecommendation,
      prescriptionRefrerral: dto.prescriptionRefrerral,
      prescriptionDrug: dto.prescriptionDrug,
      requestStatus: 'Completed',
    },
    include: {
      patient: true,
      branch: {
        select: {
          id: true,
          name: true
        }
      },
      consultancyService: {
        select: {
          id: true,
          name: true
        }
      },
      specialistAssignedTo: {
        select: {
          id: true,
          fullName: true
        }
      },
      createdBy: {
        select: {
          id: true,
          fullName: true
        }
      }
    }
  });
}

async createInvestigation(
  consultancyRequestId: string,
  dto: CreateConsultancyRequestInvestigationDto,
  user: any,
  ) {
  const request = await this.prisma.consultancyRequests.findUnique({
    where: { id: consultancyRequestId },
    include: { specialistAssignedTo: true },
  });

  if (!request || request.specialistAssignedToId !== user.id) {
    throw new BadRequestException('Not authorized to manage investigations for this request');
  }

  if (!['Submitted', 'LabResultSubmitted'].includes(request.requestStatus)) {
    throw new BadRequestException('Invalid request status for creating investigation');
  }

  const investigation = await this.prisma.investigations.findUnique({
    where: { id: dto.investigationId },
  });

  if (!investigation) {
    throw new NotFoundException('Investigation not found');
  }

  return this.prisma.consultancyRequestInvestigations.create({
    data: {
      consultancyRequestId,
      investigationId: dto.investigationId,
      requestDescription: dto.requestDescription,
      createdById: user.id,
    },
    include: {
      investigation: true,
      createdBy: {
        select: {
          id: true,
          fullName: true,
        },
      },
    },
  });
}

async bulkCreateInvestigations(
  consultancyRequestId: string,
  dto: BulkCreateInvestigationsDto,
  user: any,
  ) {
  const request = await this.prisma.consultancyRequests.findUnique({
    where: { id: consultancyRequestId },
    include: { specialistAssignedTo: true },
  });

  if (!request || request.specialistAssignedToId !== user.id) {
    throw new BadRequestException('Not authorized to manage investigations for this request');
  }

  if (!['Submitted', 'LabResultSubmitted'].includes(request.requestStatus)) {
    throw new BadRequestException('Invalid request status for creating investigations');
  }

  // Validate all investigations exist
  const investigationIds = dto.investigations.map(inv => inv.investigationId);
  const existingInvestigations = await this.prisma.investigations.findMany({
    where: { id: { in: investigationIds } },
  });

  if (existingInvestigations.length !== investigationIds.length) {
    const foundIds = existingInvestigations.map(inv => inv.id);
    const missingIds = investigationIds.filter(id => !foundIds.includes(id));
    throw new NotFoundException(`Investigations not found: ${missingIds.join(', ')}`);
  }

  // Create all investigations in a transaction
  const createdInvestigations = await this.prisma.$transaction(
    dto.investigations.map(inv =>
      this.prisma.consultancyRequestInvestigations.create({
        data: {
          consultancyRequestId,
          investigationId: inv.investigationId,
          requestDescription: inv.requestDescription,
          createdById: user.id,
        },
        include: {
          investigation: true,
          createdBy: {
            select: {
              id: true,
              fullName: true,
            },
          },
        },
      })
    )
  );

  return createdInvestigations;
}

async updateInvestigation(
consultancyRequestId: string,
investigationId: string,
dto: UpdateConsultancyRequestInvestigationDto,
user: any,
) {
const request = await this.prisma.consultancyRequests.findUnique({
  where: { id: consultancyRequestId },
  include: { specialistAssignedTo: true },
});

if (!request || request.specialistAssignedToId !== user.id) {
  throw new BadRequestException('Not authorized to manage investigations for this request');
}

if (!['Submitted', 'LabResultSubmitted'].includes(request.requestStatus)) {
  throw new BadRequestException('Invalid request status for updating investigation');
}

const investigation = await this.prisma.consultancyRequestInvestigations.findUnique({
  where: { id: investigationId },
  include: { ConsultancyRequest: true },
});

if (!investigation || investigation.consultancyRequestId !== consultancyRequestId) {
  throw new NotFoundException('Investigation not found');
}

if (investigation.resultSubmittedById) {
  throw new BadRequestException('Cannot update investigation after result is submitted');
}

return this.prisma.consultancyRequestInvestigations.update({
  where: { id: investigationId },
  data: {
    requestDescription: dto.requestDescription,
  },
  include: {
    investigation: true,
    createdBy: {
      select: {
        id: true,
        fullName: true,
      },
    },
    resultSubmittedBy: {
      select: {
        id: true,
        fullName: true,
      },
    },
  },
});
}

async deleteInvestigation(
consultancyRequestId: string,
investigationId: string,
user: any,
) {
const request = await this.prisma.consultancyRequests.findUnique({
  where: { id: consultancyRequestId },
  include: { specialistAssignedTo: true },
});

if (!request || request.specialistAssignedToId !== user.id) {
  throw new BadRequestException('Not authorized to manage investigations for this request');
}

if (!['Submitted', 'LabResultSubmitted'].includes(request.requestStatus)) {
  throw new BadRequestException('Invalid request status for deleting investigation');
}

const investigation = await this.prisma.consultancyRequestInvestigations.findUnique({
  where: { id: investigationId },
  include: { ConsultancyRequest: true },
});

if (!investigation || investigation.consultancyRequestId !== consultancyRequestId) {
  throw new NotFoundException('Investigation not found');
}

if (investigation.resultSubmittedById) {
  throw new BadRequestException('Cannot delete investigation after result is submitted');
}

await this.prisma.consultancyRequestInvestigations.delete({
  where: { id: investigationId },
});

return { message: 'Investigation deleted successfully' };
}

async submitInvestigationResult(
consultancyRequestId: string,
investigationId: string,
dto: SubmitConsultancyRequestInvestigationResultDto,
user: any,
) {
const investigation = await this.prisma.consultancyRequestInvestigations.findUnique({
  where: { id: investigationId },
  include: {
    ConsultancyRequest: {
      include: {
        createdBy: true,
      },
    },
  },
});

if (!investigation || investigation.consultancyRequestId !== consultancyRequestId) {
  throw new NotFoundException('Investigation not found');
}

const request = investigation.ConsultancyRequest;

if (request.createdById !== user.id) {
  throw new BadRequestException('Only the creator of the consultancy request can submit the result');
}

if (investigation.resultSubmittedById) {
  throw new BadRequestException('Result already submitted');
}

return this.prisma.$transaction(async (tx) => {
  const updatedInvestigation = await tx.consultancyRequestInvestigations.update({
    where: { id: investigationId },
    data: {
      resultDescription: dto.resultDescription,
      comment: dto.comment,
      resultSubmittedById: user.id,
    },
    include: {
      investigation: true,
      createdBy: {
        select: {
          id: true,
          fullName: true,
        },
      },
      resultSubmittedBy: {
        select: {
          id: true,
          fullName: true,
        },
      },
    },
  });

  if (dto.attachments && dto.attachments.length > 0) {
    await tx.consultancyRequestInvestigationAttachments.createMany({
      data: dto.attachments.map((att: any) => ({
        consultancyRequestInvestigationId: investigationId,
        fileType: att.fileType,
        file: att.file,
        comment: att.comment,
      })),
    });
  }

  return updatedInvestigation;
});
}

 
}