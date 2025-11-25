/*
  Warnings:

  - You are about to drop the column `title` on the `OwnerFolder` table. All the data in the column will be lost.
  - You are about to drop the column `titleDeed` on the `OwnerFolder` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[serialNum]` on the table `OwnerFolder` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[titleDeedNum]` on the table `OwnerFolder` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `serialNum` to the `OwnerFolder` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "OwnerFolder" DROP COLUMN "title",
DROP COLUMN "titleDeed",
ADD COLUMN     "serialNum" TEXT NOT NULL,
ADD COLUMN     "titleDeedFile" TEXT,
ADD COLUMN     "titleDeedNum" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "OwnerFolder_serialNum_key" ON "OwnerFolder"("serialNum");

-- CreateIndex
CREATE UNIQUE INDEX "OwnerFolder_titleDeedNum_key" ON "OwnerFolder"("titleDeedNum");
