import { OwnerIdType, OwnerType, PrismaClient } from '@prisma/client';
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
    
    {name:'view-title-deed-purpose',group:'Title Deed Purpose Management',type:'admin'}, 
    {name:'create-title-deed-purpose',group:'Title Deed Purpose Management',type:'admin'}, 
    {name:'update-title-deed-purpose',group:'Title Deed Purpose Management',type:'admin'}, 
    {name:'delete-title-deed-purpose',group:'Title Deed Purpose Management',type:'admin'},
   
    {name:'view-owner-folder',group:'Owner Folder Management',type:'all'}, 
    //{name:'view-all-owner-folder',group:'Owner Folder Management',type:'central_admin'}, 
    {name:'create-owner-folder',group:'Owner Folder Management',type:'central_admin'}, 
    {name:'verify-owner-folder',group:'Owner Folder Management',type:'subcity_admin'}, 
    //{name:'assign-verifier-of-owner-folder',group:'Owner Folder Management',type:'subcity_admin'}, 
    {name:'approve-owner-folder',group:'Owner Folder Management',type:'central_admin'}, 
    {name:'freeze-owner-folder',group:'Owner Folder Management',type:'central_admin'}, 
    //{name:'assign-approver-for-owner-folder',group:'Owner Folder Management',type:'central_admin'}, 

    {name:'view-change-request',group:'Change File Management',type:'all'}, 
    {name:'create-change-request',group:'Change File Management',type:'encoder'}, 
    {name:'verify-change-request',group:'Change File Management',type:'subcity_admin'}, 
    //{name:'assign-verifier-of-change-request',group:'Change File Management',type:'subcity_admin'}, 
    {name:'approve-change-request',group:'Change File Management',type:'central_admin'}, 
     
    //{name:'assign-approver-of-change-request',group:'Change File Management',type:'central_admin'}, 

    {name:'view-transfer-request',group:'Transfer Management',type:'all'}, 
    {name:'create-transfer-request',group:'Transfer Management',type:'encoder'}, 
    {name:'verify-transfer-request',group:'Transfer Management',type:'subcity_admin'}, 
    //{name:'assign-verifier-of-transfer-request',group:'Transfer Management',type:'subcity_admin'}, 
    {name:'approve-transfer-request',group:'Transfer Management',type:'central_admin'},
    //{name:'assign-approver-of-transfer-request',group:'Transfer Management',type:'central_admin'} 


    {name:'view-legalizing-request',group:'Legalizing Management',type:'all'}, 
    {name:'create-legalizing-request',group:'Legalizing Management',type:'encoder'}, 
    {name:'verify-legalizing-request',group:'Legalizing Management',type:'subcity_admin'}, 
    //{name:'assign-verifier-of-transfer-request',group:'Transfer Management',type:'subcity_admin'}, 
    {name:'approve-legalizing-request',group:'Legalizing Management',type:'central_admin'},
    //{name:'assign-approver-of-transfer-request',group:'Transfer Management',type:'central_admin'} 



    {name:'view-raised-issues',group:'Raised Issue Management',type:'subcity_admin'}, 
    {name:'view-transfer-notification',group:'Transfer Notification Management',type:'subcity_admin'},
    {name:'view-legalizing-notification',group:'Legalizing Notification Management',type:'subcity_admin'}, 

    {name:'view-audit-logs',group:'Audit and Logs Management',type:'admin'}, 
    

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
      phone:'0911111111'
    }
  });

  if (!admin) {
  admin =await prisma.user.create({
    data: {
      name: "admin",
      phone: "0911111111",
      password: await bcrypt.hash("12345678", 10), // set default password
      roleId: adminRole.id,  // if you have admin role created already
    },
  });
}



  const rolesWithPermissions = {
    "CENTRAL ADMIN": [
      "view-owner-folder",
      "approve-owner-folder",
      "view-change-request",
      "approve-change-request",
      "view-transfer-request",
      "approve-transfer-request"
    ],

    "SUBCITY ADMIN": [
      "view-owner-folder",
      "verify-owner-folder",
      "view-change-request",
      "verify-change-request",
      "view-transfer-request",
      "verify-transfer-request"
    ],

    "ENCODER": [
      "view-owner-folder",
      "create-owner-folder",
      "view-change-request",
      "create-change-request",
      "view-transfer-request",
      "create-transfer-request"
    ]
  };


  for (const [roleName, permissionNames] of Object.entries(rolesWithPermissions)) {
    try {
      let _role = await prisma.role.findFirst({ where: { name: roleName } });
    
      if (!_role) {
        _role = await prisma.role.create({ data: { name: roleName } });
      }

      console.log(`✔ Role ensured: ${_role.name}`);

      await prisma.roleHasPermission.deleteMany({ where: { roleId: _role.id } });

      for (const permName of permissionNames) {
        const permission = await prisma.permission.findUnique({ where: { name: permName } });
        if (!permission) continue;

        await prisma.roleHasPermission.upsert({
          where: { roleId_permissionId: { roleId: _role.id, permissionId: permission.id } },
          update: {},
          create: { roleId: _role.id, permissionId: permission.id },
        });
        console.log(`    ✔ Linked: ${_role.name} -> ${permName}`);
      }
    } catch (err) {
      console.error(`❌ Failed to process role "${roleName}":`, err);
    }
  }





  const addisSubcities = [
  {
    name: "Addis Ketema",
    woredas: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"]
  },
  {
    name: "Akaki Kality",
    woredas: ["01", "02", "03", "04", "05", "06", "07", "08", "09"]
  },
  {
    name: "Arada",
    woredas: ["01", "02", "03", "04", "05", "06", "07", "08", "09"]
  },
  {
    name: "Bole",
    woredas: ["01", "02", "03", "04", "05", "06", "07", "08", "09"]
  },
  {
    name: "Gullele",
    woredas: ["01", "02", "03", "04", "05", "06", "07"]
  },
  {
    name: "Kirkos",
    woredas: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13"]
  },
  {
    name: "Kolfe Keranio",
    woredas: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11"]
  },
  {
    name: "Lideta",
    woredas: ["01", "02", "03", "04", "05", "06", "07", "08", "09"]
  },
  {
    name: "Nifas Silk Lafto",
    woredas: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"]
  },
  {
    name: "Yeka",
    woredas: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11"]
  }
];

  for (const subcityData of addisSubcities) {
    // Check if subcity exists
    let subcity = await prisma.subcity.findFirst({
      where: { name: subcityData.name },
    });

    if (!subcity) {
      subcity = await prisma.subcity.create({
        data: {
          name: subcityData.name,
          createdById:admin.id
        },
      });
      console.log(`✔ Subcity created: ${subcity.name}`);
    }

    // Add woredas
    for (const woredaName of subcityData.woredas) {
      const existingWoreda = await prisma.woreda.findFirst({
        where: {
          name: woredaName,
          subcityId: subcity.id,
        },
      });

      if (!existingWoreda) {
        await prisma.woreda.create({
          data: {
            name: woredaName,
            subcityId: subcity.id,
            createdById: admin.id, // Replace with a valid userId if needed
          },
        });
        console.log(`  ✔ Woreda created: ${woredaName} in ${subcity.name}`);
      }
    }
  }




  console.log("🎉 Addis Abeba subcities & woredas seeded successfully!");
  const maleNames = [
    'Abebe', 'Bekele', 'Kebede', 'Haile', 'Meles', 'Getachew', 'Teshome', 'Alemayehu',
    'Yohannes', 'Tewodros', 'Mekonnen', 'Tesfaye', 'Biniyam', 'Samuel', 'Dawit'
  ];

  const generatedNames = new Set<string>();
  const usedIdNumbers = new Set<string>();

  for (let i = 0; i < 50; i++) {
    // Generate unique Ethiopian full name
    let fullName = '';
    do {
      const first = faker.name.firstName();
      const second = maleNames[Math.floor(Math.random() * maleNames.length)];
      const third = maleNames[Math.floor(Math.random() * maleNames.length)];
      fullName = `${first} ${second} ${third}`;
    } while (generatedNames.has(fullName));
    generatedNames.add(fullName);

    // Select random individual ID type
    const idType = faker.helpers.arrayElement([
      OwnerIdType.FAYDA,
      OwnerIdType.RESIDENCE,
      OwnerIdType.DRIVING_LICENSE,
      OwnerIdType.TIN
    ]);

    // Generate ID number based on type
   let idNumber = '';
  do {
    if (idType === OwnerIdType.TIN) {
      idNumber = faker.number.int({ min: 1000000000, max: 9999999999 }).toString(); // 10-digit
    } else if (idType === OwnerIdType.FAYDA) {
      idNumber = faker.number.int({ min: 100000000000, max: 999999999999 }).toString(); // 12-digit
    } else if (idType === OwnerIdType.RESIDENCE) {
      const letters = faker.string.alpha({ length: 2, casing: 'upper' });
      const part1 = faker.number.int({ min: 10, max: 99 });
      const part2 = faker.number.int({ min: 10000, max: 99999 });
      const part3 = faker.number.int({ min: 10, max: 99 });
      idNumber = `${letters}/${part1}/${part2}/${part3}`;
    } else if (idType === OwnerIdType.DRIVING_LICENSE) {
      const partA = faker.number.int({ min: 10, max: 99 });
      const partB = faker.number.int({ min: 10, max: 99 });
      const partC = faker.number.int({ min: 100000, max: 999999 });
      idNumber = `${partA}/${partB}/${partC}`;
    }
  } while (usedIdNumbers.has(idNumber));


    usedIdNumbers.add(idNumber);

    await prisma.owner.create({
      data: {
        name: fullName,
        ownerIdType: idType,
        ownerIdNumber: idNumber,
        ownerType: OwnerType.INDIVIDUAL,
        phone: `09${faker.string.numeric(8)}`,
        email: faker.internet.email(),
        address: faker.address.streetAddress(),
        createdById: admin.id,
      },
    });
    console.log(`Created owner: ${fullName} (${idType} - ${idNumber})`);
  }

  for (let i = 0; i < 20; i++) {
    let companyName = '';
    do {
      companyName = faker.company.name();
    } while (generatedNames.has(companyName));
    generatedNames.add(companyName);

    let idNumber = '';
    do {
      idNumber = faker.number.int({ min: 1000000000, max: 9999999999 }).toString();
 // TIN 10 digits
    } while (usedIdNumbers.has(idNumber));
    usedIdNumbers.add(idNumber);

    await prisma.owner.create({
      data: {
        name: companyName,
        ownerIdType: OwnerIdType.TIN,
        ownerIdNumber: idNumber,
        ownerType: OwnerType.ORGANIZATION,
        phone: `09${faker.string.numeric(8)}`,
        email: faker.internet.email(),
        address: faker.address.streetAddress(),
        createdById: admin.id,
      },
    });
    console.log(`Created organization: ${companyName} (TIN - ${idNumber})`);


  }
    // ==========================
    //  CREATE CENTRAL ADMINS
    // ==========================

    const centralAdminRole = await prisma.role.findUnique({
      where: { name: "CENTRAL ADMIN" }
    });

    if (!centralAdminRole) throw new Error("CENTRAL ADMIN role missing!");

    for (let i = 0; i < 5; i++) {
      const phone = `09000${faker.string.numeric(5)}`;

      const exists = await prisma.user.findFirst({ where: { phone } });
      if (exists) continue;

      await prisma.user.create({
        data: {
          name: faker.person.fullName(),
          phone,
          password: await bcrypt.hash("12345678", 10),
          roleId: centralAdminRole.id,
          subcityId: null,
          createdById: admin.id
        }
      });

      console.log(`✔ Central Admin created: ${phone}`);
    }


    const allRoles = await prisma.role.findMany();
    console.log(allRoles.map(r => r.name));

    // ==========================
    //  CREATE SUBCITY ADMINS + ENCODERS FOR EACH SUBCITY
    // ==========================

    const subcityAdminRole = await prisma.role.findUnique({
      where: { name: "SUBCITY ADMIN" }
    });
    const encoderRole = await prisma.role.findUnique({
      where: { name: "ENCODER" }
    });

    if (!subcityAdminRole) throw new Error("SUBCITY ADMIN role missing!");
    if (!encoderRole) throw new Error("ENCODER role missing!");

    const allSubcities = await prisma.subcity.findMany();

    for (const subcity of allSubcities) {
      console.log(`\n➡ Seeding users for Subcity: ${subcity.name}`);

      // --- 2 SUBCITY ADMINS ---
      for (let i = 0; i < 2; i++) {
        const phone = `0911${faker.string.numeric(6)}`;

        const exists = await prisma.user.findFirst({ where: { phone } });
        if (exists) continue;

        await prisma.user.create({
          data: {
            name: faker.person.fullName(),
            phone,
            password: await bcrypt.hash("12345678", 10),
            roleId: subcityAdminRole.id,
            subcityId: subcity.id,
            createdById: admin.id
          }
        });

        console.log(`  ✔ Subcity Admin created for ${subcity.name}: ${phone}`);
      }

      // --- 2 ENCODERS ---
      for (let i = 0; i < 2; i++) {
        const phone = `0922${faker.string.numeric(6)}`;

        const exists = await prisma.user.findFirst({ where: { phone } });
        if (exists) continue;

        await prisma.user.create({
          data: {
            name: faker.person.fullName(),
            phone,
            password: await bcrypt.hash("12345678", 10),
            roleId: encoderRole.id,
            subcityId: subcity.id,
            createdById: admin.id
          }
        });

        console.log(`  ✔ Encoder created for ${subcity.name}: ${phone}`);
      }
    }

    console.log("🎉 Central Admins, Subcity Admins & Encoders created successfully!");



    
      const purposes = [
        "Farmer Residence",
        "Farmer Grazing",
        "Farmer Cultivation",
        "Farmer Commerce",
        "Residence",
        "Mixed",
        "Religious Institute",
        "Educational Institute",
        "Health Institute",
        "Social Service",
        "Industry",
        "Parking",
        "Hotel",
        "Apartment",
        "Mall",
        "Hotel And Apartment",
        "Hotel And Mall",
        "Apartment And Mall",
        "Office",
        "Edir",
        "Commerce",
        "Business",
        "Hospital",
        "Police Station",
        "Stock",
        "Storage",
        "Police Department"
      ];
    
        console.log("Seeding title deed purpose ...");
    
        for (const name of purposes) {
          await prisma.titleDeedPurpose.upsert({
            where: { name },
            update: {},
            create: { name }
          });
        }
    
        console.log("TitleDeedPurpose seeding completed.");
      

        
    console.log('✅ Owner seeding completed!');


    }





    

  


  





main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
