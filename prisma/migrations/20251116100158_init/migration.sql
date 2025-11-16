/*
  Warnings:

  - You are about to drop the column `details` on the `Audit` table. All the data in the column will be lost.
  - You are about to drop the column `entityId` on the `Audit` table. All the data in the column will be lost.
  - You are about to drop the column `entityType` on the `Audit` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `Audit` table. All the data in the column will be lost.
  - Added the required column `modelName` to the `Audit` table without a default value. This is not possible if the table is not empty.
  - Added the required column `recordId` to the `Audit` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Audit" DROP CONSTRAINT "Audit_userId_fkey";

-- DropIndex
DROP INDEX "Audit_entityId_idx";

-- DropIndex
DROP INDEX "Audit_entityType_idx";

-- DropIndex
DROP INDEX "Audit_userId_idx";

-- AlterTable
ALTER TABLE "Audit" DROP COLUMN "details",
DROP COLUMN "entityId",
DROP COLUMN "entityType",
DROP COLUMN "userId",
ADD COLUMN     "changes" JSONB,
ADD COLUMN     "createdBy" TEXT,
ADD COLUMN     "modelName" TEXT NOT NULL,
ADD COLUMN     "recordId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "_AuditToUser" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_AuditToUser_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_AuditToUser_B_index" ON "_AuditToUser"("B");

-- CreateIndex
CREATE INDEX "Audit_createdBy_idx" ON "Audit"("createdBy");

-- CreateIndex
CREATE INDEX "Audit_modelName_idx" ON "Audit"("modelName");

-- CreateIndex
CREATE INDEX "Audit_recordId_idx" ON "Audit"("recordId");

-- AddForeignKey
ALTER TABLE "_AuditToUser" ADD CONSTRAINT "_AuditToUser_A_fkey" FOREIGN KEY ("A") REFERENCES "Audit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AuditToUser" ADD CONSTRAINT "_AuditToUser_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
