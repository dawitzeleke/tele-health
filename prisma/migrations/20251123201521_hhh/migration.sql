/*
  Warnings:

  - You are about to drop the column `requestType` on the `ChangeRequest` table. All the data in the column will be lost.
  - You are about to drop the column `tranferType` on the `ChangeRequest` table. All the data in the column will be lost.
  - You are about to drop the column `transferTo` on the `ChangeRequest` table. All the data in the column will be lost.

*/
-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "TransferType" ADD VALUE 'SHARING';
ALTER TYPE "TransferType" ADD VALUE 'INKIND_CONTRIBUTION';
ALTER TYPE "TransferType" ADD VALUE 'ARAJ';
ALTER TYPE "TransferType" ADD VALUE 'COURT_ADECISION';

-- DropIndex
DROP INDEX "ChangeRequest_tranferType_idx";

-- AlterTable
ALTER TABLE "ChangeRequest" DROP COLUMN "requestType",
DROP COLUMN "tranferType",
DROP COLUMN "transferTo";

-- CreateTable
CREATE TABLE "TransferRequest" (
    "id" TEXT NOT NULL,
    "requestedById" TEXT NOT NULL,
    "ownerFolderId" TEXT NOT NULL,
    "transferTo" TEXT NOT NULL,
    "tranferType" "TransferType" NOT NULL,
    "subcityAdminId" TEXT,
    "centralAdminId" TEXT,
    "description" TEXT,
    "status" "RequestStatus" NOT NULL DEFAULT 'CREATED',
    "attachmentUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "documentId" TEXT,
    "reviewComment" TEXT,
    "approveComment" TEXT,

    CONSTRAINT "TransferRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TransferRequest_requestedById_idx" ON "TransferRequest"("requestedById");

-- CreateIndex
CREATE INDEX "TransferRequest_ownerFolderId_idx" ON "TransferRequest"("ownerFolderId");

-- CreateIndex
CREATE INDEX "TransferRequest_subcityAdminId_idx" ON "TransferRequest"("subcityAdminId");

-- CreateIndex
CREATE INDEX "TransferRequest_centralAdminId_idx" ON "TransferRequest"("centralAdminId");

-- CreateIndex
CREATE INDEX "TransferRequest_documentId_idx" ON "TransferRequest"("documentId");

-- CreateIndex
CREATE INDEX "TransferRequest_status_idx" ON "TransferRequest"("status");

-- CreateIndex
CREATE INDEX "TransferRequest_tranferType_idx" ON "TransferRequest"("tranferType");

-- CreateIndex
CREATE INDEX "TransferRequest_createdAt_idx" ON "TransferRequest"("createdAt");

-- AddForeignKey
ALTER TABLE "TransferRequest" ADD CONSTRAINT "TransferRequest_ownerFolderId_fkey" FOREIGN KEY ("ownerFolderId") REFERENCES "OwnerFolder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransferRequest" ADD CONSTRAINT "TransferRequest_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE SET NULL ON UPDATE CASCADE;
