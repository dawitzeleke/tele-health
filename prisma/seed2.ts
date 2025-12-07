import { PrismaClient, CategoryType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // LEGALIZED categories
  const legalizedCategories = ['Lease', 'Nebar'];

  // UNLEGALIZED categories
  const unlegalizedCategories = [
    '1988',
    '1997',
    'Mideba',
    'Chereta',
    'Farmer',
    'Federal Housing',
    'Mitik',
  ];

  

  // Helper function to insert without duplication
  async function createCategoryIfNotExists(name: string, categoryType: CategoryType) {
    const exists = await prisma.documentCategory.findFirst({
      where: {
        name,
        categoryType,
      },
    });

    if (exists) {
      console.log(`Skipping duplicate: ${name} (${categoryType})`);
      return;
    }

    const admin=await prisma.user.findFirst({
    where:{
      phone:'0911111111'
    }
  });

  if(!admin)
  {
    console.log(`Admin not found!`);
    return;
  }

    await prisma.documentCategory.create({
      data: {
        name,
        categoryType,
        createdById: admin.id
      },
    });

    console.log(`Created: ${name} (${categoryType})`);
  }

  // Seed LEGALIZED
  for (const name of legalizedCategories) {
    await createCategoryIfNotExists(name, CategoryType.LEGALIZED);
  }

  // Seed UNLEGALIZED
  for (const name of unlegalizedCategories) {
    await createCategoryIfNotExists(name, CategoryType.UNLEGALIZED);
  }

  console.log('Seeding completed!');






}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
