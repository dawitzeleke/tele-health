/**
 * prisma/seedTransferRequests.ts
 *
 * Usage: ts-node prisma/seedTransferRequests.ts
 */

import { PrismaClient, CategoryType, OwnerFolderStatus, TransferType, RequestStatus } from '@prisma/client';
import { faker } from '@faker-js/faker';
import { Prisma } from '@prisma/client';
const prisma = new PrismaClient();

function pad(num: number, size = 6) {
  return num.toString().padStart(size, '0');
}

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function getRandomApprovedOwnerFolders(woredaId: string, limit = 20) {
  // fetch all APPROVED legal OwnerFolders for this woreda
  const ownerFolders = await prisma.ownerFolder.findMany({
    where: {
      woredaId,
      status: OwnerFolderStatus.APPROVED,
      documentCategory: { categoryType: CategoryType.LEGALIZED }
    },
    include: { owner: true }
  });

  // shuffle the array
  const shuffled = ownerFolders.sort(() => Math.random() - 0.5);

  // take first `limit` items
  return shuffled.slice(0, limit);
}

async function main() {
  console.log('Seeding TransferRequests...');

  // fetch reference data
  const woredas = await prisma.woreda.findMany({ include: { subcity: true } });
  const roles = await prisma.role.findMany();
  const roleByName = new Map<string, string>();
  roles.forEach(r => roleByName.set(r.name, r.id));

  // fetch legalized categories
  const categories = await prisma.documentCategory.findMany({
    where: { categoryType: CategoryType.LEGALIZED }
  });

  let createdCount = 0;
  const skippedWoredas: string[] = [];

  for (const woreda of woredas) {
    const subcityId = woreda.subcityId;

    // get encoders
    const encoderRoleId = roleByName.get('ENCODER');
    if (!encoderRoleId) {
      console.error('ENCODER role not found. Skipping woreda:', woreda.name);
      skippedWoredas.push(woreda.name);
      continue;
    }

    const encoders = await prisma.user.findMany({ where: { roleId: encoderRoleId, subcityId } });
    if (!encoders.length) {
      console.error('No ENCODER found for woreda', woreda.name);
      skippedWoredas.push(woreda.name);
      continue;
    }

    const encoderPool = encoders.map(u => u.id);

    // get SUBCITY and CENTRAL admins
    const subcityAdminRoleId = roleByName.get('SUBCITY ADMIN');
    const centralAdminRoleId = roleByName.get('CENTRAL ADMIN');

    const subcityAdmins = subcityAdminRoleId
      ? await prisma.user.findMany({ where: { roleId: subcityAdminRoleId, subcityId } })
      : [];
    const centralAdmins = centralAdminRoleId
      ? await prisma.user.findMany({ where: { roleId: centralAdminRoleId } })
      : [];

    if (!subcityAdmins.length) console.warn('No SUBCITY ADMIN in woreda', woreda.name);
    if (!centralAdmins.length) console.warn('No CENTRAL ADMIN found');

    // owners in this woreda & category
    const ownerFolders = await getRandomApprovedOwnerFolders(woreda.id, 20);

    for (const folder of ownerFolders) {
      try {
        const requestedById = randomChoice(encoderPool);
        const status = randomChoice([
          OwnerFolderStatus.VERIFIED,
          OwnerFolderStatus.APPROVED,
          OwnerFolderStatus.DISABLED
        ]) as OwnerFolderStatus;

        let subcityAdminId: string | undefined;
        let centralAdminId: string | undefined;

        const statusArray: OwnerFolderStatus[] = [
        OwnerFolderStatus.VERIFIED,
        OwnerFolderStatus.APPROVED,
        ];

        if (statusArray.includes(status)) {
          if (!subcityAdmins.length) {
            console.error(`Skipping woreda ${woreda.name} due to missing SUBCITY ADMIN`);
            skippedWoredas.push(woreda.name);
            continue;
          }
          subcityAdminId = randomChoice(subcityAdmins).id;
        }

        const statusArray2: OwnerFolderStatus[] = [
        OwnerFolderStatus.APPROVED,
        ];

        if (statusArray2.includes(status)) {
          if (!centralAdmins.length) {
            console.error(`Skipping woreda ${woreda.name} due to missing CENTRAL ADMIN`);
            skippedWoredas.push(woreda.name);
            continue;
          }
          centralAdminId = randomChoice(centralAdmins).id;
        }

        // pick random transferTo owner != current owner
        const otherOwners = await prisma.owner.findMany({
          where: { id: { not: folder.ownerId } },
          take: 1,
          orderBy: { createdAt: 'desc' }
        });
        if (!otherOwners.length) continue;
        const transferTo = otherOwners[0].id;

        const transferType = randomChoice(Object.values(TransferType));

        const newTitleDeedNum = `TitleDeed${pad(Math.floor(Math.random() * 9999999))}`;

        const allPurposes = await prisma.titleDeedPurpose.findMany();
        const randomPurpose = allPurposes[Math.floor(Math.random() * allPurposes.length)];

        const tr = await prisma.transferRequest.create({
          data: {
            requestedById,
            ownerFolderId: folder.id,
            transferTo,
            transferType,
            newTitleDeedFile: 'TitleDeed.pdf',
            newTitleDeedNum,
            attachmentUrl: 'Document0010.pdf',
            description: faker.lorem.sentence(),
            status: status === OwnerFolderStatus.APPROVED ? RequestStatus.APPROVED_SUBCITY : RequestStatus.CREATED,
            subcityAdminId,
            centralAdminId,
            purposeId:randomPurpose.id

          }
        });

        createdCount++;

        // If APPROVED, simulate central approval by disabling old folder and creating new
        if (status === OwnerFolderStatus.APPROVED) {
          const oldOwnerFolder = folder;

          await prisma.$transaction(async tx => {
            // disable old owner folder
            await tx.ownerFolder.update({
              where: { id: oldOwnerFolder.id },
              data: { status: OwnerFolderStatus.DISABLED }
            });

            // create new owner folder
            const newOwnerFolder = await tx.ownerFolder.create({
              data: {
                serialNum: oldOwnerFolder.serialNum,
                ownerId: transferTo,
                documentCategoryId: oldOwnerFolder.documentCategoryId,
                woredaId: oldOwnerFolder.woredaId,
                createdById: requestedById,
                centralAdminId,
                subcityAdminId,
                status: OwnerFolderStatus.APPROVED,
                previousOwnerFolderId: oldOwnerFolder.id,
                titleDeedFile: 'TitleDeed.pdf',
                titleDeedNum: newTitleDeedNum,
                purposeId:randomPurpose.id,
                transferType:transferType
              }
            });

            // copy folders & documents
            await copyFolderTree(tx, oldOwnerFolder.id, newOwnerFolder.id);
          });
        }
      } catch (err) {
        console.error('Error creating transferRequest:', err);
      }
    }
  }

  console.log(`Seeding finished. Created TransferRequests: ${createdCount}`);
  if (skippedWoredas.length) {
    console.log('Skipped woredas due to missing admins/encoders:', [...new Set(skippedWoredas)].join(', '));
  }


}

async function copyFolderTree(
  tx: Prisma.TransactionClient,   // <- change here
  oldOwnerFolderId: string,
  newOwnerFolderId: string
) {
  const folderMap = new Map<string, string>();

  const allFolders = await tx.folder.findMany({
    where: { ownerFolderId: oldOwnerFolderId },
    include: { documents: true },
    orderBy: { createdAt: 'asc' }
  });

  for (const folder of allFolders) {
    const newFolder = await tx.folder.create({
      data: {
        name: folder.name,
        ownerFolderId: newOwnerFolderId,
        createdById: folder.createdById,
        status: folder.status,
        parentId: null,
        previousVersionId: folder.id
      }
    });
    folderMap.set(folder.id, newFolder.id);
  }

  for (const folder of allFolders) {
    if (folder.parentId) {
      await tx.folder.update({
        where: { id: folderMap.get(folder.id) },
        data: { parentId: folderMap.get(folder.parentId) }
      });
    }
  }

  for (const folder of allFolders) {
    const newFolderId = folderMap.get(folder.id);
    for (const doc of folder.documents) {
      await tx.document.create({
        data: {
          name: doc.name,
          mimeType: doc.mimeType,
          ownerFolderId: newOwnerFolderId,
          folderId: newFolderId,
          storageKey: doc.storageKey,
          status: doc.status,
          createdById: doc.createdById,
        }
      });
    }
  }

}

main()
  .catch(e => console.error('Seeder failed:', e))
  .finally(async () => await prisma.$disconnect());
