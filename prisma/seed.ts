import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
const prisma = new PrismaClient();

async function main() {


  

  const permissions = [
    {name:'view-user',group:'User Management'}, 
    {name:'create-user',group:'User Management'}, 
    {name:'update-user',group:'User Management'}, 
    {name:'enable-disable-user',group:'User Management'}, 
    {name:'delete-user',group:'User Management'}, 
    {name:'assign-user-role',group:'User Management'}, 

    {name:'view-role-permission',group:'Role Management'}, 
    {name:'create-role',group:'Role Management'}, 
    {name:'update-role',group:'Role Management'}, 
    {name:'delete-role',group:'Role Management'}, 
    {name:'assign-role-permission',group:'Role Management'}, 
    

    {name:'view-subcity',group:'Subcity Management'}, 
    {name:'create-subcity',group:'Subcity Management'}, 
    {name:'update-subcity',group:'Subcity Management'}, 
    {name:'delete-subcity',group:'Subcity Management'}, 
    
    {name:'view-woreda',group:'Woreda Management'}, 
    {name:'create-woreda',group:'Woreda Management'}, 
    {name:'update-woreda',group:'Woreda Management'}, 
    {name:'delete-woreda',group:'Woreda Management'}, 
    
    {name:'view-document-category',group:'Document Category Management'}, 
    {name:'create-document-category',group:'Document Category Management'}, 
    {name:'update-document-category',group:'Document Category Management'}, 
    {name:'delete-document-category',group:'Document Category Management'}, 
    
    {name:'view-owner',group:'Owner Management'}, 
    {name:'create-owner',group:'Owner Management'}, 
    {name:'update-owner',group:'Owner Management'}, 
    {name:'delete-owner',group:'Owner Management'},
    {name:'view-all-owner-requests',group:'view-all-owner-requests'},  
   
    {name:'view-owner-folder',group:'Owner Folder Management'}, 
    {name:'view-all-owner-folder',group:'Owner Folder Management'}, 
    {name:'create-owner-folder',group:'Owner Folder Management'}, 
    {name:'verify-owner-folder',group:'Owner Folder Management'}, 
    {name:'assign-verifier-of-owner-folder',group:'Owner Folder Management'}, 
    {name:'approve-owner-folder',group:'Owner Folder Management'}, 
    {name:'assign-approver-for-owner-folder',group:'Owner Folder Management'}, 

    {name:'view-change-request',group:'Change File Management'}, 
    {name:'create-change-request',group:'Change File Management'}, 
    {name:'verify-change-request',group:'Change File Management'}, 
    {name:'assign-verifier-of-change-request',group:'Change File Management'}, 
    {name:'approve-change-request',group:'Change File Management'}, 
    {name:'assign-approver-of-change-request',group:'Change File Management'}, 

    {name:'view-transfer-request',group:'Transfer Management'}, 
    {name:'create-transfer-request',group:'Transfer Management'}, 
    {name:'verify-transfer-request',group:'Transfer Management'}, 
    {name:'assign-verifier-of-transfer-request',group:'Transfer Management'}, 
    {name:'approve-transfer-request',group:'Transfer Management'},
    {name:'assign-approver-of-transfer-request',group:'Transfer Management'} 

  ];
  
  for (const p of permissions) {
    const permission = await prisma.permission.findFirst({
      where: { name: p.name },
    });

    if (!permission) {
      await prisma.permission.create({
        data: {
          name: p.name,
          category: p.group,
        },
      });
    }
  }

  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: { name: 'ADMIN' },
  });

  for (const p of permissions) {
    const permission = await prisma.permission.findUnique({ where: { name: p.name } });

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
