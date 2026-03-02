// src/role-permission/role-permission.service.ts
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

@Injectable()
export class RolePermissionService {
  constructor(private prisma: PrismaService) {}

  async createRole(dto: CreateRoleDto, userId: string) {
    return await this.prisma.$transaction(async (tx) => {
      // 1. Check duplicate role
      const duplicatedRole = await tx.role.findFirst({
        where: { name: dto.name },
      });

      if (duplicatedRole) {
        throw new BadRequestException(`This role name is already taken!`);
      }

      // 2. Create role
      const role = await tx.role.create({
        data: {
          name: dto.name,
          createdById: userId,
        },
      });

      // 3. Assign permissions
      for (const permName of dto.permissions) {
        const permission = await tx.permission.findUnique({
          where: { name: permName },
        });

        if (!permission) {
          throw new NotFoundException(`Permission "${permName}" not found`);
        }

        await tx.roleHasPermission.upsert({
          where: {
            roleId_permissionId: {
              roleId: role.id,
              permissionId: permission.id,
            },
          },
          update: {},
          create: {
            roleId: role.id,
            permissionId: permission.id,
          },
        });
      }

      return role;
    });
  }


  async updateRole(dto: UpdateRoleDto) {
  return await this.prisma.$transaction(async (tx) => {
    // 1. Check if role exists
    const role = await tx.role.findUnique({
      where: { id: dto.id },
    });
    if (!role) throw new NotFoundException('Role not found');

    // 2. Check duplicate name
    const duplicatedRole = await tx.role.findFirst({
      where: {
        name: dto.name,
        NOT: { id: dto.id },
      },
    });

    if (duplicatedRole) {
      throw new BadRequestException(`This role name is already taken!`);
    }

    // 3. Update role name
    const updatedRole = await tx.role.update({
      where: { id: dto.id },
      data: { name: dto.name },
    });

    // 4. Clear old permissions
    await tx.roleHasPermission.deleteMany({
      where: { roleId: dto.id },
    });

    // 5. Assign new permissions
    for (const permName of dto.permissions) {
      const permission = await tx.permission.findUnique({
        where: { name: permName },
      });

      if (!permission) {
        throw new NotFoundException(`Permission "${permName}" not found`);
      }

      await tx.roleHasPermission.create({
        data: {
          roleId: dto.id,
          permissionId: permission.id,
        },
      });
    }

    return updatedRole;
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


  async getAllPermissionsByCategory() {
    const permissions = await this.prisma.permission.findMany({
      orderBy: [
        { category: 'asc' },
        { name: 'asc' },
      ],
    });

    const grouped: Record<
      string,
      { id: string; name: string }[]
    > = {};

    for (const perm of permissions) {
      if (!grouped[perm.category]) {
        grouped[perm.category] = [];
      }

      grouped[perm.category].push({
        id: perm.id,   // now string matches
        name: perm.name,
      });
    }

    return Object.keys(grouped).map((category) => ({
      category,
      permissions: grouped[category],
    }));
  }

  
}
