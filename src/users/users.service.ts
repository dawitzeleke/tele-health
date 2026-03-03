import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { SearchUserDto } from './dto/searchUser.dto';
import { Days } from '@prisma/client';

interface CreateSpecialistAvailableTimeDto {
  specialistId: string;
  startTime: Date;
  endTime: Date;
  day: Days;
}

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async createUser(data: CreateUserDto, userId: string) {

    const hasRoleId =
      data.roleId && data.roleId !== 'null' && data.roleId !== null;

    if (hasRoleId) {
      const role = await this.prisma.role.findFirst({
        where: { id: data.roleId },
      });

      if (!role) {
        throw new NotFoundException(`Role with ID ${data.roleId} not found!`);
      }
    }

    if (data.branchId !== null && data.branchId !== undefined && data.branchId !== '') {
      const Branch = await this.prisma.healthCareBranchs.findFirst({
        where: {
          id: data.branchId
        }
      });

      if (!Branch) {
        throw new NotFoundException(`Branch with ID ${data.branchId} not found!`);
      }

    }


    if (data.consultancyServiceId !== null && data.consultancyServiceId !== undefined && data.consultancyServiceId !== '') {
      const consultancyService = await this.prisma.consultancyServices.findFirst({
        where: {
          id: data.consultancyServiceId
        }
      });

      if (!consultancyService) {
        throw new NotFoundException(`Consultancy service with ID ${data.consultancyServiceId} not found!`);
      }

    }




    const duplicatedPhone = await this.prisma.user.findFirst({
      where: {
        phoneNumber: data.phoneNumber
      }
    });

    if (duplicatedPhone) {
      throw new BadRequestException(`This phone number is already taken`);
    }



    const duplicatedEmail = await this.prisma.user.findFirst({
      where: {
        email: data.email
      }
    });

    if (duplicatedEmail) {
      throw new BadRequestException(`Email is already taken`);
    }



    const firstPassword = Array.from({ length: 6 }, () =>
      String.fromCharCode(
        Math.random() < 0.5
          ? 65 + Math.floor(Math.random() * 26)
          : 97 + Math.floor(Math.random() * 26) // a–z
      )
    ).join('');
    const hashedPassword = await bcrypt.hash(firstPassword, 10);

    // Prepare user data, excluding patientId (handled separately)
    const { patientId, ...userData } = data;

    // Create the user
    const user = await this.prisma.user.create({
      data: { ...userData, password: hashedPassword, firstPassword: firstPassword, createdById: userId },
    });

    // If patientId is provided, link the user to the patient
    if (data.patientId) {
      await this.prisma.patients.update({
        where: { id: data.patientId },
        data: { userId: user.id },
      });
    }

    return user;
  }

  async getUsers(query: SearchUserDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (query.search) {
      where.OR = [
        { fullName: { contains: query.search, mode: 'insensitive' } },
        { phoneNumber: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        {
          role: {
            name: { contains: query.search, mode: 'insensitive' },
          },
        },
        {
          branch: {
            name: { contains: query.search, mode: 'insensitive' },
          },
        },
        {
          consultancyService: {
            name: { contains: query.search, mode: 'insensitive' },
          },
        }
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        
        
        
        select: {
          id: true,
          fullName: true,
          email: true,
          phoneNumber: true,
          gender: true,
          createdAt: true,
          isActive:true,
          firstPassword:true,

          role: {
            select: {
              id: true,
              name: true
            }
          },
          consultancyService: {
            select: {
              id: true,
              name: true,
              proficiency:true
            }
          },

          branch: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      items,
    };
  }




  async getUser(id: string) {
    return this.prisma.user.findFirst({ where: { id: id }, include: { role: true } });
  }

  async updateUser(id: string, data: UpdateUserDto) {

    const user=await this.prisma.user.findFirst({
      where:{
        id:id
      }
    });

    if(!user)
    {
        throw new NotFoundException(`Invalid user to update!`);
    }

    if(user.isPatient)
    {
        throw new NotFoundException(`You can not update patient as user!`);
    }

    const hasRoleId =
      data.roleId && data.roleId !== 'null' && data.roleId !== null;

    if (hasRoleId) {
      const role = await this.prisma.role.findFirst({
        where: { id: data.roleId },
      });

      if (!role) {
        throw new NotFoundException(`Role with ID ${data.roleId} not found!`);
      }
    }

    if (data.branchId !== null && data.branchId !== undefined && data.branchId !== '') {
      const Branch = await this.prisma.healthCareBranchs.findFirst({
        where: {
          id: data.branchId
        }
      });

      if (!Branch) {
        throw new NotFoundException(`Branch with ID ${data.branchId} not found!`);
      }

    }


    if (data.consultancyServiceId !== null && data.consultancyServiceId !== undefined && data.consultancyServiceId !== '') {
      const consultancyService = await this.prisma.consultancyServices.findFirst({
        where: {
          id: data.consultancyServiceId
        }
      });

      if (!consultancyService) {
        throw new NotFoundException(`Consultancy service with ID ${data.consultancyServiceId} not found!`);
      }

    }


    const duplicatedPhone = await this.prisma.user.findFirst({
      where: {
        phoneNumber: data.phoneNumber,
        NOT: {
          id: id
        }
      }
    });

    if (duplicatedPhone) {
      throw new BadRequestException(`This phone number is already taken`);
    }



    const duplicatedEmail = await this.prisma.user.findFirst({
      where: {
        email: data.email,
        NOT: {
          id: id
        }
      }
    });

    if (duplicatedEmail) {
      throw new BadRequestException(`Email is already taken`);
    }


    return this.prisma.user.update({ where: { id }, data: { ...data } });
  }

  async disableEnable(id: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: id
      }
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found!`);
    }

    return this.prisma.user.update({ where: { id }, data: { isActive: !user.isActive } });
  }

  async deleteUser(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found!`);
    }

   
    if(user.isPatient)
    {
        throw new NotFoundException(`You can not delete patient as user!`);
    }
    

    // Safe hard delete
    return this.prisma.user.delete({ where: { id } });
  }

  async assignRole(userId: string, roleId: string) {
    const checkRole = await this.prisma.role.findUnique({ where: { id: roleId } });

    if (!checkRole) {
      throw new NotFoundException(`Role with ID ${roleId} not found!`);
    }
    return this.prisma.user.update({ where: { id: userId }, data: { roleId } });
  }

  // ========== Specialist Available Times ==========

  async getSpecialistAvailableTimes(specialistId: string) {
    const specialist = await this.prisma.user.findUnique({
      where: { id: specialistId },
    });

    if (!specialist) {
      throw new NotFoundException(`Specialist with ID ${specialistId} not found!`);
    }

    return this.prisma.specialistAvailableTime.findMany({
      where: { specialistId },
      orderBy: { day: 'asc' },
    });
  }

  async addSpecialistAvailableTime(data: CreateSpecialistAvailableTimeDto, createdById: string) {
    const specialist = await this.prisma.user.findUnique({
      where: { id: data.specialistId },
    });

    if (!specialist) {
      throw new NotFoundException(`Specialist with ID ${data.specialistId} not found!`);
    }

    const createdBy = await this.prisma.user.findUnique({
      where: { id: createdById },
    });

    if (!createdBy) {
      throw new NotFoundException(`User with ID ${createdById} not found!`);
    }

    // Check for overlapping time slots on the same day
    const existingSlots = await this.prisma.specialistAvailableTime.findMany({
      where: {
        specialistId: data.specialistId,
        day: data.day,
      },
    });

    for (const slot of existingSlots) {
      const existingStart = slot.startTime.getTime();
      const existingEnd = slot.endTime.getTime();
      const newStart = data.startTime.getTime();
      const newEnd = data.endTime.getTime();

      if (newStart < existingEnd && newEnd > existingStart) {
        throw new BadRequestException(
          `Time slot overlaps with an existing availability on ${data.day}`
        );
      }
    }

    return this.prisma.specialistAvailableTime.create({
      data: {
        specialistId: data.specialistId,
        startTime: data.startTime,
        endTime: data.endTime,
        day: data.day,
        createdById: createdById,
      },
    });
  }

  async deleteSpecialistAvailableTime(id: string) {
    const availableTime = await this.prisma.specialistAvailableTime.findUnique({
      where: { id },
    });

    if (!availableTime) {
      throw new NotFoundException(`Available time with ID ${id} not found!`);
    }

    return this.prisma.specialistAvailableTime.delete({
      where: { id },
    });
  }

}
