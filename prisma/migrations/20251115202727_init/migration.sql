/*
  Warnings:

  - The values [DRAFT,ACTIVE,ARCHIVED] on the enum `DocumentStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [DRAFT,ACTIVE,DEACTIVE] on the enum `OwnerFolderStatus` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `previousFolderId` on the `OwnerFolder` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "DocumentStatus_new" AS ENUM ('CREATED', 'VERIFIED', 'APPROVED', 'DELETED');
ALTER TABLE "public"."Document" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "public"."DocumentVersion" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Document" ALTER COLUMN "status" TYPE "DocumentStatus_new" USING ("status"::text::"DocumentStatus_new");
ALTER TABLE "DocumentVersion" ALTER COLUMN "status" TYPE "DocumentStatus_new" USING ("status"::text::"DocumentStatus_new");
ALTER TYPE "DocumentStatus" RENAME TO "DocumentStatus_old";
ALTER TYPE "DocumentStatus_new" RENAME TO "DocumentStatus";
DROP TYPE "public"."DocumentStatus_old";
ALTER TABLE "Document" ALTER COLUMN "status" SET DEFAULT 'CREATED';
ALTER TABLE "DocumentVersion" ALTER COLUMN "status" SET DEFAULT 'CREATED';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "OwnerFolderStatus_new" AS ENUM ('CREATED', 'SUBMITTED', 'VERIFIED', 'APPROVED', 'DISABLED');
ALTER TABLE "public"."OwnerFolder" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "OwnerFolder" ALTER COLUMN "status" TYPE "OwnerFolderStatus_new" USING ("status"::text::"OwnerFolderStatus_new");
ALTER TYPE "OwnerFolderStatus" RENAME TO "OwnerFolderStatus_old";
ALTER TYPE "OwnerFolderStatus_new" RENAME TO "OwnerFolderStatus";
DROP TYPE "public"."OwnerFolderStatus_old";
ALTER TABLE "OwnerFolder" ALTER COLUMN "status" SET DEFAULT 'CREATED';
COMMIT;

-- DropForeignKey
ALTER TABLE "OwnerFolder" DROP CONSTRAINT "OwnerFolder_previousFolderId_fkey";

-- DropIndex
DROP INDEX "OwnerFolder_previousFolderId_idx";

-- AlterTable
ALTER TABLE "Document" ALTER COLUMN "status" SET DEFAULT 'CREATED';

-- AlterTable
ALTER TABLE "DocumentVersion" ALTER COLUMN "status" SET DEFAULT 'CREATED';

-- AlterTable
ALTER TABLE "OwnerFolder" DROP COLUMN "previousFolderId",
ADD COLUMN     "centralAdminId" TEXT,
ADD COLUMN     "subcityAdminId" TEXT,
ALTER COLUMN "status" SET DEFAULT 'CREATED';

-- CreateIndex
CREATE INDEX "OwnerFolder_subcityAdminId_idx" ON "OwnerFolder"("subcityAdminId");

-- CreateIndex
CREATE INDEX "OwnerFolder_centralAdminId_idx" ON "OwnerFolder"("centralAdminId");

-- AddForeignKey
ALTER TABLE "OwnerFolder" ADD CONSTRAINT "OwnerFolder_subcityAdminId_fkey" FOREIGN KEY ("subcityAdminId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OwnerFolder" ADD CONSTRAINT "OwnerFolder_centralAdminId_fkey" FOREIGN KEY ("centralAdminId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
