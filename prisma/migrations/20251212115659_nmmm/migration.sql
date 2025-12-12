/*
  Warnings:

  - A unique constraint covering the columns `[serialNum]` on the table `OwnerFolder` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "OwnerFolder" ADD COLUMN     "name" TEXT,
ALTER COLUMN "serialNum" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "OwnerFolder_serialNum_key" ON "OwnerFolder"("serialNum");
