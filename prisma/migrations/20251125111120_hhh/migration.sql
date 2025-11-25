/*
  Warnings:

  - You are about to drop the column `faydaId` on the `Owner` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[OwnerIdType,ownerIdNumber]` on the table `Owner` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `OwnerIdType` to the `Owner` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ownerIdNumber` to the `Owner` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "OwnerIdType" AS ENUM ('FAYDA', 'TIN', 'RESIDENCE');

-- DropIndex
DROP INDEX "Owner_faydaId_key";

-- AlterTable
ALTER TABLE "Owner" DROP COLUMN "faydaId",
ADD COLUMN     "OwnerIdType" TEXT NOT NULL,
ADD COLUMN     "ownerIdNumber" TEXT NOT NULL,
ADD COLUMN     "photo" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Owner_OwnerIdType_ownerIdNumber_key" ON "Owner"("OwnerIdType", "ownerIdNumber");
