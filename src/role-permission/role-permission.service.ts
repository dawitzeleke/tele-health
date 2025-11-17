// src/role-permission/role-permission.service.ts
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

@Injectable()
export class RolePermissionService {
  constructor(private prisma: PrismaService) {}

  async createRole(dto: CreateRoleDto,userId:string) {

    const duplicatedRole=await this.prisma.role.findFirst({
      where:{
        name:dto.name
      }
    });

    if(duplicatedRole)
    {
      throw new BadRequestException(`This role name is already taken!`);
    }

    return this.prisma.role.create({
      data: { name: dto.name,createdById:userId },
    });
  }

  async updateRole(dto: UpdateRoleDto) {
    const role = await this.prisma.role.findUnique({ where: { id: dto.id } });
    if (!role) throw new NotFoundException('Role not found');

    const duplicatedRole=await this.prisma.role.findFirst({
      where:{
        name:dto.name,
        NOT:{
          id:dto.id
        }
      }
    });

    if(duplicatedRole)
    {
      throw new BadRequestException(`This role name is already taken!`);
    }

    return this.prisma.role.update({
      where: { id: dto.id },
      data: { name: dto.name },
    });
  }

  

  async assignPermissions(dto: AssignPermissionsDto) {
    const role = await this.prisma.role.findUnique({ where: { id: dto.roleId } });
    if (!role) throw new NotFoundException('Role not found');

    for (const permName of dto.permissions) {
      const permission = await this.prisma.permission.findUnique({ where: { name: permName } });
      if (!permission) throw new NotFoundException(`Permission "${permName}" not found`);

      await this.prisma.roleHasPermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: permission.id } },
        update: {},
        create: { roleId: role.id, permissionId: permission.id },
      });
    }

    return { message: 'Permissions assigned successfully' };
  }

  async getRolesWithPermissions() {
    return this.prisma.role.findMany({
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
      },
    });
  }


  async getOneRole(id:string) {
    return this.prisma.role.findFirst({
      where:{id:id},
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
      },
    });
  }


  async deleteRole(roleId: string) {
    const role = await this.prisma.role.findUnique({
      where: { id: roleId },
    });

    if (!role) throw new NotFoundException('Role not found');

    return this.prisma.$transaction(async (tx) => {
      // 1️⃣ Remove the role from all users
      await tx.user.updateMany({
        where: { roleId },
        data: { roleId: null },
      });

      // 2️⃣ Delete role permissions
      await tx.roleHasPermission.deleteMany({
        where: { roleId },
      });

      // 3️⃣ Finally delete the role
      return tx.role.delete({
        where: { id: roleId },
      });
    });
  }


  async getAllPermissions()
  {
    return this.prisma.permission.findMany();
  }

  
}
