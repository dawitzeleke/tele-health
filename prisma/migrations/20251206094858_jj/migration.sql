/*
  Warnings:

  - A unique constraint covering the columns `[refNo]` on the table `OwnerFolder` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "OwnerFolder" ADD COLUMN     "refNo" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "OwnerFolder_refNo_key" ON "OwnerFolder"("refNo");
