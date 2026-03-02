import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { SearchUserDto } from './dto/searchUser.dto';
@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async createUser(data: CreateUserDto,userId:string) {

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

    if(data.branchId !== null && data.branchId !== undefined && data.branchId !== '')
    {
      const Branch=await this.prisma.healthCareBranchs.findFirst({where:{
        id:data.branchId
      }});

      if(!Branch)
      {
        throw new NotFoundException(`Branch with ID ${data.branchId} not found!`);
      }
       
    }


    if(data.consultancyServiceId !== null && data.consultancyServiceId !== undefined && data.consultancyServiceId !== '')
    {
      const consultancyService=await this.prisma.consultancyServices.findFirst({where:{
        id:data.consultancyServiceId
      }});

      if(!consultancyService)
      {
        throw new NotFoundException(`Consultancy service with ID ${data.consultancyServiceId} not found!`);
      }
       
    }

  

    const duplicatedPhone=await this.prisma.user.findFirst({where:{
        phoneNumber:data.phoneNumber
    }});

    if(duplicatedPhone)
    {
      throw new BadRequestException(`This phone number is already taken`);
    }



    const duplicatedEmail=await this.prisma.user.findFirst({where:{
        email:data.email
    }});

    if(duplicatedEmail)
    {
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


    return this.prisma.user.create({
      data: { ...data, password: hashedPassword,firstPassword:firstPassword,createdById:userId },
    });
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




  async getUser(id:string) {
    return this.prisma.user.findFirst({ where:{id:id},include: { role: true } });
  }

  async updateUser(id: string, data: UpdateUserDto) {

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

    if(data.branchId !== null && data.branchId !== undefined && data.branchId !== '')
    {
      const Branch=await this.prisma.healthCareBranchs.findFirst({where:{
        id:data.branchId
      }});

      if(!Branch)
      {
        throw new NotFoundException(`Branch with ID ${data.branchId} not found!`);
      }
       
    }


    if(data.consultancyServiceId !== null && data.consultancyServiceId !== undefined && data.consultancyServiceId !== '')
    {
      const consultancyService=await this.prisma.consultancyServices.findFirst({where:{
        id:data.consultancyServiceId
      }});

      if(!consultancyService)
      {
        throw new NotFoundException(`Consultancy service with ID ${data.consultancyServiceId} not found!`);
      }
       
    }

  

    const duplicatedPhone=await this.prisma.user.findFirst({where:{
        phoneNumber:data.phoneNumber,
        NOT:{
          id:id
        }
    }});

    if(duplicatedPhone)
    {
      throw new BadRequestException(`This phone number is already taken`);
    }



    const duplicatedEmail=await this.prisma.user.findFirst({where:{
        email:data.email,
        NOT:{
          id:id
        }
    }});

    if(duplicatedEmail)
    {
      throw new BadRequestException(`Email is already taken`);
    }


    return this.prisma.user.update({ where: { id },  data: { ...data } });
  }

  async disableEnable(id: string) 
  {
    const user = await this.prisma.user.findUnique({
      where:{
        id:id
      }
    });

    if(!user)
    {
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

    // List all relations of User to check
    const userRelations = [
      'requestFormOptions'
     
    ];

    // Count related records dynamically
    for (const relation of userRelations) {
      const count = await this.prisma.user
        .findUnique({ where: { id }, select: { [relation]: true } })
        .then((u) => (u && (u as any)[relation]?.length ? (u as any)[relation].length : 0));

      if (count > 0) {
        throw new BadRequestException(
          `Cannot delete user: related records exist in '${relation}'`
        );
      }
    }

    // Safe hard delete
    return this.prisma.user.delete({ where: { id } });
  }

  async assignRole(userId: string, roleId: string) {
    const checkRole=await this.prisma.role.findUnique({where:{id:roleId}});
    
    if(!checkRole)
    {
      throw new NotFoundException(`Role with ID ${roleId} not found!`);
    }
    return this.prisma.user.update({ where: { id: userId }, data: { roleId } });
  }
  
}
