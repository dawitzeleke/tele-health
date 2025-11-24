/*
  Warnings:

  - You are about to drop the column `tranferType` on the `TransferRequest` table. All the data in the column will be lost.
  - Added the required column `transferType` to the `TransferRequest` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "TransferRequest_tranferType_idx";

-- AlterTable
ALTER TABLE "TransferRequest" DROP COLUMN "tranferType",
ADD COLUMN     "transferType" "TransferType" NOT NULL;

-- CreateIndex
CREATE INDEX "TransferRequest_transferType_idx" ON "TransferRequest"("transferType");
