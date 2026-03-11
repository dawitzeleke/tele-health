import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ObsService } from '../obs/obs.service';
import { Prisma } from '@prisma/client';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class PatientsService {
  constructor(
    private prisma: PrismaService,
    private obsService: ObsService
  ) {}

  async create(dto: CreatePatientDto, user: any) { // user from interceptor
    if (!user.branchId) {
      throw new BadRequestException('You are not assigned to any branch');
    }

    if (dto.regionId) {
      const region = await this.prisma.region.findUnique({
        where: { id: dto.regionId }
      });

      if (!region) {
        throw new NotFoundException('Region not found');
      }
    }

   

    const existingPhone = await this.prisma.patients.findFirst({
      where: { phoneNumber: dto.phoneNumber }
    });

    if (existingPhone) {
      throw new BadRequestException('Phone number already registered');
    }


    if (!user.branchId) {
     
        throw new NotFoundException('Branch is required!');
      
    }


    const patientData = {
      ...dto,
      branchId: user.branchId,
      createdById: user.id
    };

    if (patientData.dob) {
      patientData.dob = new Date(patientData.dob + 'T00:00:00.000Z').toISOString();
    }

    return this.prisma.patients.create({
      data: patientData
    });
  }

  async findAll(page: number = 1, limit: number = 10, search?: string) {
    const skip = (page - 1) * limit;

    const where = search ? {
      OR: [
        { firstName: { contains: search, mode: Prisma.QueryMode.insensitive } },
        { middleName: { contains: search, mode: Prisma.QueryMode.insensitive } },
        { lastName: { contains: search, mode: Prisma.QueryMode.insensitive } },
        { phoneNumber: { contains: search } }
      ]
    } : {};

    const [patients, total] = await Promise.all([
      this.prisma.patients.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          region: true,
          user: {
            select:{
              id:true,
              fullName:true,
              isActive:true,
              firstPassword:true
            }
          },
          branch: true,
          createdBy: {
            select:{
              id:true,
              fullName:true
            }
          }
        }
      }),
      this.prisma.patients.count({ where })
    ]);

    return {
      data: patients,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit)
    };
  }

  async findOne(id: string) {
    const patient = await this.prisma.patients.findUnique({
      where: { id },
      include: {
        region: true,
        user: {
          select:{
            id:true,
            fullName:true,
            isActive:true,
            firstPassword:true
          }
        },
        branch: true,
        createdBy: {
          select:{
            id:true,
            fullName:true
          }
        },
        consultancyRequests: true
      }
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    return patient;
  }

  async findAllByBranch(branchId: string, page: number = 1, limit: number = 10, search?: string) {
    const skip = (page - 1) * limit;

    const where = {
      branchId,
      ...(search ? {
        OR: [
          { firstName: { contains: search, mode: Prisma.QueryMode.insensitive } },
          { middleName: { contains: search, mode: Prisma.QueryMode.insensitive } },
          { lastName: { contains: search, mode: Prisma.QueryMode.insensitive } },
          { phoneNumber: { contains: search } }
        ]
      } : {})
    };

    const [patients, total] = await Promise.all([
      this.prisma.patients.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          region: true,
          user: {
            select:{
              id:true,
              fullName:true,
              isActive:true,
              firstPassword:true
            }
          },
          branch: true,
          createdBy: {
            select:{
              id:true,
              fullName:true
            }
          }
        }
      }),
      this.prisma.patients.count({ where })
    ]);

    return {
      data: patients,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit)
    };
  }

  async update(id: string, dto: UpdatePatientDto, user: any) {
    const patient = await this.prisma.patients.findUnique({
      where: { id },
      include:{
        consultancyRequests:true,
        viprequests:true
      }
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    if (patient.branchId !== user.branchId) {
      throw new BadRequestException('You can only update patients registered in your branch');
    }

    
    if(patient.consultancyRequests.length > 0)
    {
      throw new NotFoundException('This patient is already used in some consultancy service request');
    }

    if(patient.viprequests.length > 0)
    {
      throw new NotFoundException('This patient is already used in some vip request');
    }

    if (dto.phoneNumber && dto.phoneNumber !== patient.phoneNumber) {
      const existingPhone = await this.prisma.patients.findFirst({
        where: { phoneNumber: dto.phoneNumber }
      });

      if (existingPhone) {
        throw new BadRequestException('Phone number already registered');
      }
    }

    if (dto.regionId && dto.regionId !== patient.regionId) {
      const region = await this.prisma.region.findUnique({
        where: { id: dto.regionId }
      });

      if (!region) {
        throw new NotFoundException('Region not found');
      }
    }

    const updateData = {
      ...dto
    };

    if (updateData.dob) {
      updateData.dob = new Date(updateData.dob + 'T00:00:00.000Z').toISOString();
    }

    return this.prisma.patients.update({
      where: { id },
      data: updateData
    });
  }

  async delete(id: string, user: any) {
    const patient = await this.prisma.patients.findUnique({
      where: { id },
      select: {
        createdById: true,
        consultancyRequests: {
          select: {
            id: true
          }
        }
      }
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    if (patient.createdById !== user.id) {
      throw new BadRequestException('You can only delete patients you registered');
    }

    if (patient.consultancyRequests.length > 0) {
      throw new BadRequestException('Cannot delete patient with associated requests');
    }

    return this.prisma.patients.delete({
      where: { id }
    });
  }

  async switchToVip(patientId: string, user: any, remark?: string, file?: Express.Multer.File) {
    // Handle file upload to OBS
    let storageKey: string | undefined;
    if (file) {
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substring(2, 8);
      const extension = file.originalname.split('.').pop() || 'pdf';
      storageKey = `vip-switching/${patientId}/${timestamp}-${randomStr}.${extension}`;
      
      // Upload to OBS
      await this.obsService.uploadObject(
        file.buffer,
        storageKey,
        file.mimetype
      );
    }

    // Find the patient
    const patient = await this.prisma.patients.findUnique({
      where: { id: patientId },
      include: {
        user: true
      }
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    // Check if patient already has a user account
    if (patient.userId) {
      // Check if the user is already active
      const existingUser = await this.prisma.user.findUnique({
        where: { id: patient.userId }
      });

      if (existingUser) {
        if (!existingUser.isActive) {
          // Reactivate the user account
          await this.prisma.user.update({
            where: { id: existingUser.id },
            data: { isActive: true }
          });

          // Save to VIP switching history
          await this.prisma.patientVIPswitchingHistory.create({
            data: {
              patientId: patient.id,
              madeVIPById: user.id,
              madeVIPRemark: remark || '',
              madeVIPRemarkAttachment: storageKey || ''
            }
          });

          return {
            message: 'VIP user account reactivated successfully',
            userId: existingUser.id,
            patientId: patient.id
          };
        }
        // User is already active, return existing user info
        return {
          message: 'VIP user account already exists and is active',
          userId: existingUser.id,
          patientId: patient.id
        };
      }
    }

    // Check for duplicate phone number in User table
    const duplicatedPhone = await this.prisma.user.findFirst({
      where: {
        phoneNumber: patient.phoneNumber
      }
    });

    if (duplicatedPhone) {
      throw new BadRequestException('This phone number is already taken by another user');
    }

    // Create full name from patient first, middle, last name
    const fullName = [patient.firstName, patient.middleName, patient.lastName]
      .filter(Boolean)
      .join(' ');

    // Create email from phone number
    const email = patient.phoneNumber;

    // Generate random password
    const firstPassword = Array.from({ length: 6 }, () =>
      String.fromCharCode(
        Math.random() < 0.5
          ? 65 + Math.floor(Math.random() * 26)
          : 97 + Math.floor(Math.random() * 26)
      )
    ).join('');
    const hashedPassword = await bcrypt.hash(firstPassword, 10);



    // Create user account
    const vipUser = await this.prisma.user.create({
      data: {
        fullName,
        email,
        phoneNumber: patient.phoneNumber,
        gender: patient.gender,
        password: hashedPassword,
        firstPassword: firstPassword,
        isPatient:true,
        createdById: user.id
      }
    });

    // Link user to patient
    await this.prisma.patients.update({
      where: { id: patientId },
      data: { userId: vipUser.id }
    });

    // Save to VIP switching history
    await this.prisma.patientVIPswitchingHistory.create({
      data: {
        patientId: patient.id,
        madeVIPById: user.id,
        madeVIPRemark: remark || '',
        madeVIPRemarkAttachment: storageKey || ''
      }
    });

    return {
      message: 'VIP user account created successfully',
      userId: vipUser.id,
      patientId: patient.id,
      firstPassword
    };
  }

  async disableVip(patientId: string, remark?: string, file?: Express.Multer.File, userId?: string) {
    // Handle file upload to OBS
    let storageKey: string | undefined;
    if (file) {
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substring(2, 8);
      const extension = file.originalname.split('.').pop() || 'pdf';
      storageKey = `vip-switching/${patientId}/${timestamp}-${randomStr}.${extension}`;
      
      // Upload to OBS
      await this.obsService.uploadObject(
        file.buffer,
        storageKey,
        file.mimetype
      );
    }

    // Find the patient
    const patient = await this.prisma.patients.findUnique({
      where: { id: patientId },
      include: {
        user: true
      }
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    // Check if patient has a user account
    if (!patient.userId) {
      throw new BadRequestException('This patient does not have a VIP account');
    }

    // Check if the user exists
    const existingUser = await this.prisma.user.findUnique({
      where: { id: patient.userId }
    });

    if (!existingUser) {
      throw new NotFoundException('User account not found');
    }

    // Check if the user is already inactive
    if (!existingUser.isActive) {
      return {
        message: 'VIP user account is already disabled',
        userId: existingUser.id,
        patientId: patient.id
      };
    }

    // Disable the user account
    await this.prisma.user.update({
      where: { id: existingUser.id },
      data: { isActive: false }
    });

    // Save to VIP switching history
    if (userId) {
      await this.prisma.patientVIPswitchingHistory.create({
        data: {
          patientId: patient.id,
          madeVIPById: userId,
          madeVIPRemark: remark || '',
          madeVIPRemarkAttachment: storageKey || ''
        }
      });
    }

    return {
      message: 'VIP user account disabled successfully',
      userId: existingUser.id,
      patientId: patient.id
    };
  }
}