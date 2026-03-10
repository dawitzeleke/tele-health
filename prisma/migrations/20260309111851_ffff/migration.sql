/*
  Warnings:

  - You are about to drop the column `barCode` on the `ConsultancyRequests` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ConsultancyRequests" DROP COLUMN "barCode",
ADD COLUMN     "labBarCode" TEXT,
ADD COLUMN     "prescriptionBarCode" TEXT;
