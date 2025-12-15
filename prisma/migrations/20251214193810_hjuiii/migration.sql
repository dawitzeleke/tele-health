/*
  Warnings:

  - You are about to drop the column `previousVersionId` on the `Folder` table. All the data in the column will be lost.
  - You are about to drop the `DocumentVersion` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RequestDetail` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "DocumentVersion" DROP CONSTRAINT "DocumentVersion_createdById_fkey";

-- DropForeignKey
ALTER TABLE "DocumentVersion" DROP CONSTRAINT "DocumentVersion_documentId_fkey";

-- DropForeignKey
ALTER TABLE "DocumentVersion" DROP CONSTRAINT "DocumentVersion_sourceVersionId_fkey";

-- DropForeignKey
ALTER TABLE "Folder" DROP CONSTRAINT "Folder_previousVersionId_fkey";

-- DropForeignKey
ALTER TABLE "RequestDetail" DROP CONSTRAINT "RequestDetail_changeToDocumentId_fkey";

-- DropForeignKey
ALTER TABLE "RequestDetail" DROP CONSTRAINT "RequestDetail_requestId_fkey";

-- DropForeignKey
ALTER TABLE "RequestDetail" DROP CONSTRAINT "RequestDetail_targetDocumentId_fkey";

-- DropIndex
DROP INDEX "Folder_previousVersionId_idx";

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "changeRequestId" TEXT;

-- AlterTable
ALTER TABLE "Folder" DROP COLUMN "previousVersionId",
ADD COLUMN     "changeRequestId" TEXT;

-- DropTable
DROP TABLE "DocumentVersion";

-- DropTable
DROP TABLE "RequestDetail";

-- AddForeignKey
ALTER TABLE "Folder" ADD CONSTRAINT "Folder_changeRequestId_fkey" FOREIGN KEY ("changeRequestId") REFERENCES "ChangeRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_changeRequestId_fkey" FOREIGN KEY ("changeRequestId") REFERENCES "ChangeRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;
