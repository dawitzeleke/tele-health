import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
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

    if(data.subcityId !== null && data.subcityId !== undefined && data.subcityId !== '')
    {
      const subcity=await this.prisma.subcity.findFirst({where:{
        id:data.subcityId
      }});

      if(!subcity)
      {
        throw new NotFoundException(`Subcity with ID ${data.subcityId} not found!`);
      }
       
    }

    const duplicatedEmail=await this.prisma.user.findFirst({where:{
        email:data.email
    }});

    if(duplicatedEmail)
    {
      throw new BadRequestException(`This email is already taken`);
    }

    const duplicatedUserName=await this.prisma.user.findFirst({where:{
        username:data.username
    }});

    if(duplicatedUserName)
    {
      throw new BadRequestException(`This user name is already taken`);
    }



    const firstPassword = Array.from({ length: 6 }, () =>
      String.fromCharCode(
        Math.random() < 0.5
          ? 65 + Math.floor(Math.random() * 26) // A–Z
          : 97 + Math.floor(Math.random() * 26) // a–z
      )
    ).join('');
    const hashedPassword = await bcrypt.hash(firstPassword, 10);


    return this.prisma.user.create({
      data: { ...data, password: hashedPassword,firstPassword:firstPassword,createdById:userId },
    });
  }

  async getUsers() {
    return this.prisma.user.findMany({ include: { role: true } });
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

    if(data.subcityId !== null && data.subcityId !== undefined && data.subcityId !== '')
    {
      const subcity=await this.prisma.subcity.findFirst({where:{
        id:data.subcityId
      }});

      if(!subcity)
      {
        throw new NotFoundException(`Subcity with ID ${data.subcityId} not found!`);
      }
       
    }

    const duplicatedEmail=await this.prisma.user.findFirst({where:{
        email:data.email,
        NOT:{
          id:id
        }
    }});

    if(duplicatedEmail)
    {
      throw new BadRequestException(`This email is already taken`);
    }

    const duplicatedUserName=await this.prisma.user.findFirst({where:{
        username:data.username,
        NOT:{
          id:id
        }
    }});

    if(duplicatedUserName)
    {
      throw new BadRequestException(`This user name is already taken`);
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
      'createdOwnerFolders',
      'createdDocumentVersions',
      'performedOwnershipChanges',
      'audits',
      'ownershipChanges',
      'ownershipChangeRequests',
      'subcities',
      'subcitiesCreatedBy',
      'woredas',
      'woredaUpdates',
      'documentCategories',
      'documentCategorieUpdates',
      'owners',
      'ownerUpdates',
      'folders',
      'documents',
      'ownerFolderCetralAdmins',
      'ownerFolderSubcityAdmins',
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
    return this.prisma.user.update({ where: { id: userId }, data: { roleId } });
  }
  
}
