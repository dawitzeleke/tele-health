/**
 * prisma/seedOwnerFolders.ts
 *
 * Legalized categories get serial/title numbers and coordinates.
 * Unlegalized categories have these fields set to null.
 * REJECTED_BY_SUBCITY_ADMIN and REJECTED_BY_CENTRAL_ADMIN are removed.
 */

import { PrismaClient, CategoryType, OwnerFolderStatus, DocumentStatus } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

function pad(num: number, size = 7) {
  return num.toString().padStart(size, '0');
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// approximate Addis Ababa bounding box
const ADDIS_LAT_MIN = 8.85;
const ADDIS_LAT_MAX = 9.05;
const ADDIS_LON_MIN = 38.66;
const ADDIS_LON_MAX = 38.92;

async function main() {
  console.log('Seeding owner folders...');

  const woredas = await prisma.woreda.findMany({ include: { subcity: true } });
  const categories = await prisma.documentCategory.findMany();
  const roles = await prisma.role.findMany();

  const roleByName = new Map<string, string>();
  roles.forEach((r) => roleByName.set(r.name, r.id));

  const existingOwnerFolders = await prisma.ownerFolder.findMany({
    select: { serialNum: true, titleDeedNum: true, oldTitleDeedNum: true },
  });

  let maxSerial = 0;
  let maxTitle = 0;
  let maxOldTitle = 0;

  for (const row of existingOwnerFolders) {
    if (row.serialNum) {
      const m = row.serialNum.match(/SN0*([0-9]+)/i);
      if (m) maxSerial = Math.max(maxSerial, parseInt(m[1], 10));
    }
    if (row.titleDeedNum) {
      const m = row.titleDeedNum.match(/TitleDeed0*([0-9]+)/i);
      if (m) maxTitle = Math.max(maxTitle, parseInt(m[1], 10));
    }
    if (row.oldTitleDeedNum) {
      const m = row.oldTitleDeedNum.match(/oldTitleDeed0*([0-9]+)/i);
      if (m) maxOldTitle = Math.max(maxOldTitle, parseInt(m[1], 10));
    }
  }

  let createdCount = 0;
  const skippedWoredas: string[] = [];

  for (const woreda of woredas) {
    const woredaId = woreda.id;
    const subcityId = woreda.subcityId;

    const encoderRoleId = roleByName.get('ENCODER');
    if (!encoderRoleId) {
      console.error(`ENCODER role missing. Skipping woreda ${woreda.name}`);
      skippedWoredas.push(woreda.name);
      continue;
    }

    const encoders = await prisma.user.findMany({
      where: { roleId: encoderRoleId, subcityId },
    });

    if (!encoders.length) {
      console.error(`No encoder found in subcity ${subcityId}. Skipping woreda ${woreda.name}`);
      skippedWoredas.push(woreda.name);
      continue;
    }

    const encoderPool = encoders.map((u) => u.id);

    for (const category of categories) {
      const want = randomInt(100, 200);

      const ownersWithFolder = await prisma.owner.findMany({
        where: { ownerFolders: { some: { woredaId } } },
      });

      const ownersByCreators = await prisma.owner.findMany({
        where: { createdBy: { subcityId } },
      });

      const ownerIdSet = new Set<string>();
      ownersWithFolder.forEach((o) => ownerIdSet.add(o.id));
      ownersByCreators.forEach((o) => ownerIdSet.add(o.id));

      let ownerIds = Array.from(ownerIdSet);

      if (ownerIds.length < want) {
        const remaining = want - ownerIds.length;
        const more = await prisma.owner.findMany({
          take: remaining,
          where: { id: { notIn: ownerIds } },
          orderBy: { createdAt: 'desc' },
        });
        more.forEach((o) => ownerIds.push(o.id));
      }

      if (!ownerIds.length) {
        console.warn(`No owners to seed for woreda ${woreda.name} / category ${category.name}`);
        continue;
      }

      ownerIds = ownerIds.sort(() => Math.random() - 0.5).slice(0, want);

      const possibleStatuses = [
        OwnerFolderStatus.CREATED,
        OwnerFolderStatus.SUBMITTED,
        OwnerFolderStatus.VERIFIED,
        OwnerFolderStatus.APPROVED,
        OwnerFolderStatus.DISABLED,
      ];

      for (const ownerId of ownerIds) {
        const requestedById = randomChoice(encoderPool);
        const status = randomChoice(possibleStatuses);

        let subcityAdminId: string | null = null;
        let centralAdminId: string | null = null;

        const statusArray: OwnerFolderStatus[] = [
        OwnerFolderStatus.VERIFIED,
        OwnerFolderStatus.APPROVED,
        OwnerFolderStatus.DISABLED,
        ];

        if (statusArray.includes(status)) {
          const subcityAdminRoleId = roleByName.get('SUBCITY ADMIN');
          if (!subcityAdminRoleId) {
            console.error(`SUBCITY ADMIN role missing. Skipping woreda ${woreda.name}`);
            skippedWoredas.push(woreda.name);
            break;
          }
          const admins = await prisma.user.findMany({
            where: { roleId: subcityAdminRoleId, subcityId },
          });
          if (!admins.length) {
            console.error(`No SUBCITY ADMIN found. Skipping woreda ${woreda.name}`);
            skippedWoredas.push(woreda.name);
            break;
          }
          subcityAdminId = randomChoice(admins).id;
        }

        const statusArray2: OwnerFolderStatus[] = [
        OwnerFolderStatus.APPROVED,
        OwnerFolderStatus.DISABLED,
        ];

        if (statusArray2.includes(status)) {

          const centralAdminRoleId = roleByName.get('CENTRAL ADMIN');
          if (!centralAdminRoleId) {
            console.error(`CENTRAL ADMIN role missing. Skipping woreda ${woreda.name}`);
            skippedWoredas.push(woreda.name);
            break;
          }
          const centrals = await prisma.user.findMany({
            where: { roleId: centralAdminRoleId },
          });
          if (!centrals.length) {
            console.error(`No CENTRAL ADMIN found. Skipping woreda ${woreda.name}`);
            skippedWoredas.push(woreda.name);
            break;
          }
          centralAdminId = randomChoice(centrals).id;
        }

        // **Legalized vs Unlegalized**
        let serialNum: string | null = null;
        let titleDeedNum: string | null = null;
        let oldTitleDeedNum: string | null = null;
        let firstPointX: number | null = null;
        let firstPointY: number | null = null;
        let titleDeedFile: string | null = null;


        maxSerial++;
        serialNum = `SN${pad(maxSerial, 7)}`;

        if (category.categoryType === CategoryType.LEGALIZED) {
          
          maxTitle++;
          maxOldTitle++;
          titleDeedNum = `TitleDeed${pad(maxTitle, 6)}`;
          oldTitleDeedNum = `oldTitleDeed${pad(maxOldTitle, 6)}`;
          firstPointY = parseFloat((Math.random() * (ADDIS_LAT_MAX - ADDIS_LAT_MIN) + ADDIS_LAT_MIN).toFixed(6));
          firstPointX = parseFloat((Math.random() * (ADDIS_LON_MAX - ADDIS_LON_MIN) + ADDIS_LON_MIN).toFixed(6));
          titleDeedFile = 'Titledeed.pdf';
        }

        try {
          const folderRecord = await prisma.ownerFolder.create({
            data: {
              serialNum,
              titleDeedNum,
              oldTitleDeedNum,
              ownerId,
              documentCategoryId: category.id,
              woredaId,
              createdById: requestedById,
              subcityAdminId: subcityAdminId ?? undefined,
              centralAdminId: centralAdminId ?? undefined,
              firstPointX: firstPointX ?? undefined,
              firstPointY: firstPointY ?? undefined,
              status,
              titleDeedFile: titleDeedFile ?? undefined,
            },
          });

          createdCount++;

          // Create folders
          const folderCount = randomInt(1, 3);
          for (let f = 0; f < folderCount; f++) {
            const fRecord = await prisma.folder.create({
              data: {
                name: `${randomChoice([
                  'TitleDeed Docs',
                  'Survey Records',
                  'Land Map',
                  'Service Attachments',
                ])} - ${faker.word.noun()}`,
                ownerFolderId: folderRecord.id,
                createdById: requestedById,
                status:status===OwnerFolderStatus.DISABLED?DocumentStatus.APPROVED:status,
              },
            });

            // inner documents
            const docCount = randomInt(0, 4);
            for (let d = 0; d < docCount; d++) {
              await prisma.document.create({
                data: {
                  name: `${randomChoice([
                    'Title Deed Copy',
                    'Survey Report',
                    'Boundary Map',
                    'Ownership Cert',
                  ])} - ${faker.word.words(2)}`,
                  mimeType: 'application/pdf',
                  ownerFolderId: folderRecord.id,
                  folderId: fRecord.id,
                  storageKey: `Document${pad(randomInt(1, 10), 4)}.pdf`,
                  status:status===OwnerFolderStatus.DISABLED?DocumentStatus.APPROVED:status,
                  createdById: requestedById,
                },
              });
            }
          }

          // top-level documents
          const topDocs = randomInt(1, 3);
          for (let t = 0; t < topDocs; t++) {
            await prisma.document.create({
              data: {
                name: `${randomChoice([
                  'Title Deed',
                  'Transfer Form',
                  'Encumbrance Report',
                ])} - ${faker.word.words(2)}`,
                mimeType: 'application/pdf',
                ownerFolderId: folderRecord.id,
                storageKey: `Document${pad(randomInt(1, 10), 4)}.pdf`,
                status:status===OwnerFolderStatus.DISABLED?DocumentStatus.APPROVED:status,
                createdById: requestedById,
              },
            });
          }
        } catch (err) {
          console.error('Failed to create OwnerFolder for ownerId:', ownerId, err);
        }
      }
    }
  }

  console.log(`Seeding finished. Created OwnerFolders: ${createdCount}`);
  if (skippedWoredas.length) {
    console.log(
      'Skipped woredas:',
      [...new Set(skippedWoredas)].join(', ')
    );
  }
}

main()
  .catch((e) => console.error('Seeder failed:', e))
  .finally(async () => await prisma.$disconnect());
