import {  PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
const prisma = new PrismaClient();
import { faker } from '@faker-js/faker';
async function main() {

    const permissions = [
      {name:'view-user',group:'User Management',type:'admin'}, 
      {name:'create-user',group:'User Management',type:'admin'}, 
      {name:'update-user',group:'User Management',type:'admin'}, 
      {name:'enable-disable-user',group:'User Management',type:'admin'}, 
      {name:'delete-user',group:'User Management',type:'admin'}, 
      {name:'assign-user-role',group:'User Management',type:'admin'}, 

      {name:'view-role',group:'Role Management',type:'admin'}, 
      {name:'create-role',group:'Role Management',type:'admin'}, 
      {name:'update-role',group:'Role Management',type:'admin'}, 
      {name:'delete-role',group:'Role Management',type:'admin'}, 
      {name:'assign-role-permission',group:'Role Management',type:'admin'}, 
      
      {name:'view-region',group:'Region Management',type:'admin'}, 
      {name:'create-region',group:'Region Management',type:'admin'}, 
      {name:'update-region',group:'Region Management',type:'admin'}, 
      {name:'delete-region',group:'Region Management',type:'admin'}, 
      

      {name:'view-branch',group:'HealthCare Branch Management',type:'admin'}, 
      {name:'create-branch',group:'HealthCare Branch Management',type:'admin'}, 
      {name:'update-branch',group:'HealthCare Branch Management',type:'admin'}, 
      {name:'delete-branch',group:'HealthCare Branch Management',type:'admin'}, 
      
      
      {name:'view-consultancy-services',group:'Consultancy Services Management',type:'admin'}, 
      {name:'create-consultancy-services',group:'Consultancy Services Management',type:'admin'}, 
      {name:'update-consultancy-services',group:'Consultancy Services Management',type:'admin'}, 
      {name:'delete-consultancy-services',group:'Consultancy Services Management',type:'admin'}, 
      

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
      else 
      {
        await prisma.permission.updateMany({
          where:{
            id:permission.id
          },
          data: {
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


    let admin=await prisma.user.findFirst({
      where:{
        email:'admin@gmail.com'
      }
    });

    if (!admin) {
      admin =await prisma.user.create({
        data: {
          phoneNumber:"0911111111",
          fullName: "admin",
          email: "admin@gmail.com",
          gender:"Male",
          password: await bcrypt.hash("12345678", 10), // set default password
          roleId: adminRole.id,  // if you have admin role created already
        },
      });
    }  

    console.log('✅ Data seeding completed!');

}





    

  


  





main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
