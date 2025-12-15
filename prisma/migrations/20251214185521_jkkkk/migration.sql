/*
  Warnings:

  - You are about to drop the column `documentId` on the `ChangeRequest` table. All the data in the column will be lost.
  - Added the required column `assignedToId` to the `ChangeRequest` table without a default value. This is not possible if the table is not empty.
  - Added the required column `issueRefNo` to the `RaisedIssue` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "ChangeRequest" DROP CONSTRAINT "ChangeRequest_documentId_fkey";

-- DropIndex
DROP INDEX "ChangeRequest_documentId_idx";

-- AlterTable
ALTER TABLE "ChangeRequest" DROP COLUMN "documentId",
ADD COLUMN     "assignedToId" TEXT NOT NULL,
ADD COLUMN     "raisedIssueId" TEXT;

-- AlterTable
ALTER TABLE "RaisedIssue" ADD COLUMN     "issueRefNo" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "TransferNotification" ADD COLUMN     "otherInfo" TEXT;

-- AddForeignKey
ALTER TABLE "ChangeRequest" ADD CONSTRAINT "ChangeRequest_requestedById_fkey" FOREIGN KEY ("requestedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChangeRequest" ADD CONSTRAINT "ChangeRequest_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChangeRequest" ADD CONSTRAINT "ChangeRequest_subcityAdminId_fkey" FOREIGN KEY ("subcityAdminId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChangeRequest" ADD CONSTRAINT "ChangeRequest_centralAdminId_fkey" FOREIGN KEY ("centralAdminId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChangeRequest" ADD CONSTRAINT "ChangeRequest_raisedIssueId_fkey" FOREIGN KEY ("raisedIssueId") REFERENCES "RaisedIssue"("id") ON DELETE SET NULL ON UPDATE CASCADE;
