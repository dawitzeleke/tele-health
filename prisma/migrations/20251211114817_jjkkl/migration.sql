/*
  Warnings:

  - Added the required column `purposeId` to the `TransferRequest` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "TransferRequest" ADD COLUMN     "purposeId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "TransferRequest" ADD CONSTRAINT "TransferRequest_purposeId_fkey" FOREIGN KEY ("purposeId") REFERENCES "TitleDeedPurpose"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
