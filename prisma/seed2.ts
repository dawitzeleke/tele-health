import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
import { faker } from '@faker-js/faker';
async function main() {

  

}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
