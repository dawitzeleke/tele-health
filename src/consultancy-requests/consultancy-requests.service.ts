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
      throw new NotFoundException('Patient not found!');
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

/**
 * Generate lab barcode for a consultancy request
 * Only generates if:
 * 1. The request has investigation requests
 * 2. The request was created by the currently logged in user
 */
async generateLabBarCode(consultancyRequestId: string, user: any) {
  // Find the request
  const request = await this.prisma.consultancyRequests.findUnique({
    where: { id: consultancyRequestId },
    include: {
      consultancyRequestInvestigations: {
        include: {
          investigation: true,
        },
      },
    },
  });

  if (!request) {
    throw new NotFoundException('Consultancy request not found');
  }

  // Check if request was created by the currently logged in user
  if (request.createdById !== user.id) {
    throw new BadRequestException('You can only generate lab barcode for your own requests');
  }

  // Check if request has investigations
  if (!request.consultancyRequestInvestigations || request.consultancyRequestInvestigations.length === 0) {
    throw new BadRequestException('No investigations found for this request');
  }

  // Generate lab barcode if not already present
  if (request.labBarCode) {
    return {
      labBarCode: request.labBarCode,
      message: 'Lab barcode already exists',
    };
  }

  // Generate unique lab barcode (format: LAB-{timestamp}-{random})
  const labBarCode = `LAB-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  // Update the request with the generated lab barcode
  const updatedRequest = await this.prisma.consultancyRequests.update({
    where: { id: consultancyRequestId },
    data: { labBarCode },
    include: {
      patient: true,
      consultancyService: {
        select: {
          id: true,
          name: true,
        },
      },
      consultancyRequestInvestigations: {
        include: {
          investigation: true,
        },
      },
    },
  });

  return {
    labBarCode: updatedRequest.labBarCode,
    requestId: updatedRequest.id,
    patientName: `${updatedRequest.patient.firstName} ${updatedRequest.patient.middleName} ${updatedRequest.patient.lastName}`,
    investigations: updatedRequest.consultancyRequestInvestigations.map((inv) => ({
      id: inv.id,
      name: inv.investigation.name,
      description: inv.requestDescription,
    })),
  };
}

/**
 * Generate prescription barcode for a consultancy request
 * Only generates if:
 * 1. The request status is 'Completed'
 * 2. The request was created by the currently logged in user
 */
async generatePrescriptionBarCode(consultancyRequestId: string, user: any) {
  // Find the request
  const request = await this.prisma.consultancyRequests.findUnique({
    where: { id: consultancyRequestId },
    include: {
      patient: true,
      consultancyService: {
        select: {
          id: true,
          name: true,
        },
      },
      specialistAssignedTo: {
        select: {
          id: true,
          fullName: true,
        },
      },
    },
  });

  if (!request) {
    throw new NotFoundException('Consultancy request not found');
  }

  // Check if request was created by the currently logged in user
  if (request.createdById !== user.id) {
    throw new BadRequestException('You can only generate prescription barcode for your own requests');
  }

  // Check if request is completed
  if (request.requestStatus !== 'Completed') {
    throw new BadRequestException('Prescription barcode can only be generated for completed requests');
  }

  // Generate prescription barcode if not already present
  if (request.prescriptionBarCode) {
    return {
      prescriptionBarCode: request.prescriptionBarCode,
      message: 'Prescription barcode already exists',
    };
  }

  // Generate unique prescription barcode (format: RX-{timestamp}-{random})
  const prescriptionBarCode = `RX-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  // Update the request with the generated prescription barcode
  const updatedRequest = await this.prisma.consultancyRequests.update({
    where: { id: consultancyRequestId },
    data: { prescriptionBarCode },
    include: {
      patient: true,
      consultancyService: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return {
    prescriptionBarCode: updatedRequest.prescriptionBarCode,
    requestId: updatedRequest.id,
    patientName: `${updatedRequest.patient.firstName} ${updatedRequest.patient.middleName} ${updatedRequest.patient.lastName}`,
    consultancyService: updatedRequest.consultancyService.name,
  };
}

  /**
   * Calculate the investigation status for a consultancy request
   * - New: if there is no submitted result AND labBarCode not generated
   * - Onprogress: if labBarCode is generated AND there is no submitted result
   * - Draft: if there is some submitted result
   * - Lab Result Submitted: if all investigations are submitted
   */
  private calculateInvestigationStatus(
    investigations: { resultSubmittedById: string | null }[],
    labBarCode: string | null,
  ): string {
    // If there are no investigations, consider it as New
    if (!investigations || investigations.length === 0) {
      return 'NEW';
    }

    const totalInvestigations = investigations.length;
    const submittedResults = investigations.filter(inv => inv.resultSubmittedById !== null).length;

    // If all results are submitted
    if (submittedResults === totalInvestigations) {
      return 'RESULT-SUBMITTED';
    }

    // If there are some submitted results
    if (submittedResults > 0) {
      return 'DRAFT';
    }

    // If no results submitted
    if (!labBarCode) {
      return 'NEW';
    }

    // labBarCode is generated but no results submitted yet
    return 'ONPROGRESS';
  }

  /**
   * Get list of consultancy requests with investigations for the current user
   * Only returns requests where createdById is the current user OR specialistAssignedToId is the current user
   */
  async findAllWithInvestigationsForSpecificUser(
    params: {
      page?: number;
      limit?: number;
      search?: string;
      status?: string;
    },
    user: any,
  ) {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const search = params.search || '';
    const statusFilter = params.status;
    const skip = (page - 1) * limit;

    // Build the where clause to filter by user ownership
    const where: any = {
      OR: [
        { createdById: user.id },
        { specialistAssignedToId: user.id },
      ],
      consultancyRequestInvestigations: {
        some: {},
      },
    };

    // Add search condition
    if (search) {
      where.AND = [
        ...where.OR,
        { patient: { firstName: { contains: search, mode: 'insensitive' } } },
        { patient: { middleName: { contains: search, mode: 'insensitive' } } },
        { patient: { lastName: { contains: search, mode: 'insensitive' } } },
        { patient: { phoneNumber: { contains: search, mode: 'insensitive' } } },
        { consultancyService: { name: { contains: search, mode: 'insensitive' } } },
        { branch: { name: { contains: search, mode: 'insensitive' } } },
        { specialistAssignedTo: { fullName: { contains: search, mode: 'insensitive' } } },
        { createdBy: { fullName: { contains: search, mode: 'insensitive' } } },
        { labBarCode: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Add status filter at database level (before pagination)
    if (statusFilter) {
      const statusLower = statusFilter.toLowerCase();

      if (statusLower === 'new') {
        // New: labBarCode is null AND no investigations have submitted results
        where.labBarCode = null;
        where.consultancyRequestInvestigations = {
          some: {
            resultSubmittedById: null,
          },
        };
      } else if (statusLower === 'onprogress') {
        // Onprogress: labBarCode is NOT null AND no investigations have submitted results
        where.labBarCode = { not: null };
        where.consultancyRequestInvestigations = {
          some: {
            resultSubmittedById: null,
          },
        };
      } else if (statusLower === 'draft') {
        // Draft: some investigations have submitted results (but not all)
        // This means at least one has resultSubmittedById AND at least one doesn't
        where.consultancyRequestInvestigations = {
          some: {
            resultSubmittedById: { not: null },
          },
        };
        // Also ensure not all are submitted - we need to exclude those where ALL have resultSubmittedById
        // For now, we'll handle this by also fetching those with ALL submitted and filtering out
      } else if (statusLower === 'result-submitted') {
        // Lab Result Submitted: all investigations have submitted results AND labBarCode exists
        where.labBarCode = { not: null };
        where.consultancyRequestInvestigations = {
          every: {
            resultSubmittedById: { not: null },
          },
        };
      }
    }

    // Fetch requests with investigations
    let [data, total] = await Promise.all([
      this.prisma.consultancyRequests.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          patient: true,
          branch: {
            select: {
              id: true,
              name: true,
            },
          },
          consultancyService: {
            select: {
              id: true,
              name: true,
            },
          },
          specialistAssignedTo: {
            select: {
              id: true,
              fullName: true,
            },
          },
          createdBy: {
            select: {
              id: true,
              fullName: true,
            },
          },
          consultancyRequestInvestigations: {
            select: {
              id: true,
              investigationId: true,
              requestDescription: true,
              resultSubmittedById: true,
              createdAt: true,
              investigation: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      }),
      this.prisma.consultancyRequests.count({ where }),
    ]);

    // For Draft status: filter out requests where ALL investigations are submitted
    // (since we can't do this easily in Prisma, we filter in memory)
    if (statusFilter && statusFilter.toLowerCase() === 'draft') {
      data = data.filter(request => {
        const investigations = request.consultancyRequestInvestigations;
        const submittedCount = investigations.filter(inv => inv.resultSubmittedById !== null).length;
        return submittedCount > 0 && submittedCount < investigations.length;
      });
    }

    // Get all matching requests (without pagination) to calculate counts by investigationStatus
    const allRequests = await this.prisma.consultancyRequests.findMany({
      where,
      select: {
        id: true,
        labBarCode: true,
        consultancyRequestInvestigations: {
          select: {
            resultSubmittedById: true,
          },
        },
      },
    });

    // Calculate counts by investigationStatus
    const statusCounts: Record<string, number> = {
      NEW: 0,
      ONPROGRESS: 0,
      DRAFT: 0,
      'RESULT-SUBMITTED': 0,
    };

    for (const request of allRequests) {
      const investigationStatus = this.calculateInvestigationStatus(
        request.consultancyRequestInvestigations,
        request.labBarCode,
      );
      statusCounts[investigationStatus]++;
    }

    // Calculate investigation status for each request (for response)
    const dataWithStatus = data.map(request => {
      const investigationStatus = this.calculateInvestigationStatus(
        request.consultancyRequestInvestigations,
        request.labBarCode,
      );

      return {
        id: request.id,
        investigationStatus,
        labRequestCount: request.consultancyRequestInvestigations.length,
        // Flattened patient fields with custom names
        firstName: request.patient.firstName,
        middleName: request.patient.middleName,
        lastName: request.patient.lastName,
        phoneNumber: request.patient.phoneNumber,
        // Flattened branch
        branchName: request.branch.name,
        // Flattened consultancyService
        consultancyServiceName: request.consultancyService.name,
        // Flattened specialistAssignedTo
        specialistId: request.specialistAssignedTo?.id || null,
        specialistFullName: request.specialistAssignedTo?.fullName || null,
        // Flattened createdBy
        createdByFullName: request.createdBy.fullName,
        createdAt: request.createdAt,
        updatedAt: request.updatedAt,
        // Include investigations array
      };
    });

    return {
      data: dataWithStatus,
      total,
      page,
      limit,
      statusCounts,
    };
  }


  async findAllWithInvestigationsGeneral(
    params: {
      page?: number;
      limit?: number;
      search?: string;
      status?: string;
    },
    user: any,
  ) {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const search = params.search || '';
    const statusFilter = params.status;
    const skip = (page - 1) * limit;

    // Build the where clause to filter by user ownership
 
    const where: any = {
      consultancyRequestInvestigations: {
        some: {},
      },
    };

    // Branch filter
    if (user.branchId) {
      where.branchId = user.branchId;
    }

    // Search filter
    if (search) {
      where.AND = [
        {
          OR: [
            { patient: { firstName: { contains: search, mode: 'insensitive' } } },
            { patient: { middleName: { contains: search, mode: 'insensitive' } } },
            { patient: { lastName: { contains: search, mode: 'insensitive' } } },
            { patient: { phoneNumber: { contains: search, mode: 'insensitive' } } },
            { consultancyService: { name: { contains: search, mode: 'insensitive' } } },
            { branch: { name: { contains: search, mode: 'insensitive' } } },
            { specialistAssignedTo: { fullName: { contains: search, mode: 'insensitive' } } },
            { createdBy: { fullName: { contains: search, mode: 'insensitive' } } },
            { labBarCode: { contains: search, mode: 'insensitive' } },
          ],
        },
      ];
    }

    // Add status filter at database level (before pagination)
    if (statusFilter) {
      const statusLower = statusFilter.toLowerCase();

      if (statusLower === 'new') {
        // New: labBarCode is null AND no investigations have submitted results
        where.labBarCode = null;
        where.consultancyRequestInvestigations = {
          some: {
            resultSubmittedById: null,
          },
        };
      } else if (statusLower === 'onprogress') {
        // Onprogress: labBarCode is NOT null AND no investigations have submitted results
        where.labBarCode = { not: null };
        where.consultancyRequestInvestigations = {
          some: {
            resultSubmittedById: null,
          },
        };
      } else if (statusLower === 'draft') {
        // Draft: some investigations have submitted results (but not all)
        // This means at least one has resultSubmittedById AND at least one doesn't
        where.consultancyRequestInvestigations = {
          some: {
            resultSubmittedById: { not: null },
          },
        };
        // Also ensure not all are submitted - we need to exclude those where ALL have resultSubmittedById
        // For now, we'll handle this by also fetching those with ALL submitted and filtering out
      } else if (statusLower === 'result-submitted') {
        // Lab Result Submitted: all investigations have submitted results AND labBarCode exists
        where.labBarCode = { not: null };
        where.consultancyRequestInvestigations = {
          every: {
            resultSubmittedById: { not: null },
          },
        };
      }
    }

    // Fetch requests with investigations
    let [data, total] = await Promise.all([
      this.prisma.consultancyRequests.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          patient: true,
          branch: {
            select: {
              id: true,
              name: true,
            },
          },
          consultancyService: {
            select: {
              id: true,
              name: true,
            },
          },
          specialistAssignedTo: {
            select: {
              id: true,
              fullName: true,
            },
          },
          createdBy: {
            select: {
              id: true,
              fullName: true,
            },
          },
          consultancyRequestInvestigations: {
            select: {
              id: true,
              investigationId: true,
              requestDescription: true,
              resultSubmittedById: true,
              createdAt: true,
              investigation: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      }),
      this.prisma.consultancyRequests.count({ where }),
    ]);

    // For Draft status: filter out requests where ALL investigations are submitted
    // (since we can't do this easily in Prisma, we filter in memory)
    if (statusFilter && statusFilter.toLowerCase() === 'draft') {
      data = data.filter(request => {
        const investigations = request.consultancyRequestInvestigations;
        const submittedCount = investigations.filter(inv => inv.resultSubmittedById !== null).length;
        return submittedCount > 0 && submittedCount < investigations.length;
      });
    }

    // Get all matching requests (without pagination) to calculate counts by investigationStatus
    const allRequests = await this.prisma.consultancyRequests.findMany({
      where,
      select: {
        id: true,
        labBarCode: true,
        consultancyRequestInvestigations: {
          select: {
            resultSubmittedById: true,
          },
        },
      },
    });

    // Calculate counts by investigationStatus
    const statusCounts: Record<string, number> = {
      NEW: 0,
      ONPROGRESS: 0,
      DRAFT: 0,
      'RESULT-SUBMITTED': 0,
    };

    for (const request of allRequests) {
      const investigationStatus = this.calculateInvestigationStatus(
        request.consultancyRequestInvestigations,
        request.labBarCode,
      );
      statusCounts[investigationStatus]++;
    }

    // Calculate investigation status for each request (for response)
    const dataWithStatus = data.map(request => {
      const investigationStatus = this.calculateInvestigationStatus(
        request.consultancyRequestInvestigations,
        request.labBarCode,
      );

      return {
        id: request.id,
        investigationStatus,
        labRequestCount: request.consultancyRequestInvestigations.length,
        // Flattened patient fields with custom names
        firstName: request.patient.firstName,
        middleName: request.patient.middleName,
        lastName: request.patient.lastName,
        phoneNumber: request.patient.phoneNumber,
        // Flattened branch
        branchName: request.branch.name,
        // Flattened consultancyService
        consultancyServiceName: request.consultancyService.name,
        // Flattened specialistAssignedTo
        specialistId: request.specialistAssignedTo?.id || null,
        specialistFullName: request.specialistAssignedTo?.fullName || null,
        // Flattened createdBy
        createdByFullName: request.createdBy.fullName,
        createdAt: request.createdAt,
        updatedAt: request.updatedAt,
        // Include investigations array
      };
    });

    return {
      data: dataWithStatus,
      total,
      page,
      limit,
      statusCounts,
    };
  }

}
