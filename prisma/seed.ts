import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
const prisma = new PrismaClient();

async function main() {


  

  const permissions = [
    'view-user', 
    'create-user', 
    'update-user', 
    'enable-disable-user',
    'delete-user',
    'assign-user-role',

    'view-role-permission',
    'create-role',
    'update-role',
    'delete-role',
    'assign-role-permission',
    

    'view-subcity',
    'create-subcity',
    'update-subcity',
    'delete-subcity',
    
    'view-woreda',
    'create-woreda',
    'update-woreda',
    'delete-woreda',
    
    'view-document-category',
    'create-document-category',
    'update-document-category',
    'delete-document-category',
    
    'view-owner',
    'create-owner',
    'update-owner',
    'delete-owner',
   
    'view-owner-folder',
    'create-owner-folder',
    'update-owner-folder',
    'delete-owner-folder',
    'verify-owner-folder',
    'approve-owner-folder'


  ];
  
  for (const p of permissions) {
    await prisma.permission.upsert({
      where: { name: p },
      update: {},
      create: { name: p },
    });
  }

  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: { name: 'ADMIN' },
  });

  for (const p of permissions) {
    const permission = await prisma.permission.findUnique({ where: { name: p } });

    if (!permission) {
      throw new Error(`Permission "${p}" not found`);
    }

    await prisma.roleHasPermission.upsert({
      where: { roleId_permissionId: { roleId: adminRole.id, permissionId: permission.id } },
      update: {},
      create: { roleId: adminRole.id, permissionId: permission.id },
    });
  }


  const admin=await prisma.user.findFirst({
    where:{
      username:'admin@gmail.com'
    }
  });

  if (!admin) {
  await prisma.user.create({
    data: {
      name: "admin",
      email: "admin@gmail.com",
      username: "admin@gmail.com",
      password: await bcrypt.hash("12345678", 10), // set default password
      roleId: adminRole.id,  // if you have admin role created already
    },
  });
}

}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
