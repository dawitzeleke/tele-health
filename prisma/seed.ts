import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
const prisma = new PrismaClient();

async function main() {


  

  const permissions = [
    {name:'view-user',group:'User Management',type:'admin'}, 
    {name:'create-user',group:'User Management',type:'admin'}, 
    {name:'update-user',group:'User Management',type:'admin'}, 
    {name:'enable-disable-user',group:'User Management',type:'admin'}, 
    {name:'delete-user',group:'User Management',type:'admin'}, 
    {name:'assign-user-role',group:'User Management',type:'admin'}, 

    {name:'view-role-permission',group:'Role Management',type:'admin'}, 
    {name:'create-role',group:'Role Management',type:'admin'}, 
    {name:'update-role',group:'Role Management',type:'admin'}, 
    {name:'delete-role',group:'Role Management',type:'admin'}, 
    {name:'assign-role-permission',group:'Role Management',type:'admin'}, 
    

    {name:'view-subcity',group:'Subcity Management',type:'admin'}, 
    {name:'create-subcity',group:'Subcity Management',type:'admin'}, 
    {name:'update-subcity',group:'Subcity Management',type:'admin'}, 
    {name:'delete-subcity',group:'Subcity Management',type:'admin'}, 
    
    {name:'view-woreda',group:'Woreda Management',type:'admin'}, 
    {name:'create-woreda',group:'Woreda Management',type:'admin'}, 
    {name:'update-woreda',group:'Woreda Management',type:'admin'}, 
    {name:'delete-woreda',group:'Woreda Management',type:'admin'}, 
    
    {name:'view-document-category',group:'Document Category Management',type:'admin'}, 
    {name:'create-document-category',group:'Document Category Management',type:'admin'}, 
    {name:'update-document-category',group:'Document Category Management',type:'admin'}, 
    {name:'delete-document-category',group:'Document Category Management',type:'admin'}, 
    
    {name:'view-owner',group:'Owner Management',type:'admin'}, 
    {name:'create-owner',group:'Owner Management',type:'admin'}, 
    {name:'update-owner',group:'Owner Management',type:'admin'}, 
    {name:'delete-owner',group:'Owner Management',type:'admin'},
    {name:'view-all-owner-requests',group:'view-all-owner-requests',type:'admin'},  
   
    {name:'view-owner-folder',group:'Owner Folder Management',type:'all'}, 
    {name:'view-all-owner-folder',group:'Owner Folder Management',type:'central_admin'}, 
    {name:'create-owner-folder',group:'Owner Folder Management',type:'central_admin'}, 
    {name:'verify-owner-folder',group:'Owner Folder Management',type:'subcity_admin'}, 
    {name:'assign-verifier-of-owner-folder',group:'Owner Folder Management',type:'subcity_admin'}, 
    {name:'approve-owner-folder',group:'Owner Folder Management',type:'central_admin'}, 
    {name:'assign-approver-for-owner-folder',group:'Owner Folder Management',type:'central_admin'}, 

    {name:'view-change-request',group:'Change File Management',type:'all'}, 
    {name:'create-change-request',group:'Change File Management',type:'encoder'}, 
    {name:'verify-change-request',group:'Change File Management',type:'subcity_admin'}, 
    {name:'assign-verifier-of-change-request',group:'Change File Management',type:'subcity_admin'}, 
    {name:'approve-change-request',group:'Change File Management',type:'central_admin'}, 
    {name:'assign-approver-of-change-request',group:'Change File Management',type:'central_admin'}, 

    {name:'view-transfer-request',group:'Transfer Management',type:'all'}, 
    {name:'create-transfer-request',group:'Transfer Management',type:'encoder'}, 
    {name:'verify-transfer-request',group:'Transfer Management',type:'subcity_admin'}, 
    {name:'assign-verifier-of-transfer-request',group:'Transfer Management',type:'subcity_admin'}, 
    {name:'approve-transfer-request',group:'Transfer Management',type:'central_admin'},
    {name:'assign-approver-of-transfer-request',group:'Transfer Management',type:'central_admin'} 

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
      phone:'0911111111'
    }
  });

  if (!admin) {
  await prisma.user.create({
    data: {
      name: "admin",
      phone: "0911111111",
      password: await bcrypt.hash("12345678", 10), // set default password
      roleId: adminRole.id,  // if you have admin role created already
    },
  });
}

}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
