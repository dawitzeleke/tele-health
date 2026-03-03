/*
  Warnings:

  - Added the required column `branchId` to the `VIPRequest` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "VIPRequest" ADD COLUMN     "branchId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "VIPRequest" ADD CONSTRAINT "VIPRequest_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "HealthCareBranchs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
