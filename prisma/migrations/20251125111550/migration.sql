/*
  Warnings:

  - You are about to drop the column `OwnerIdType` on the `Owner` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[ownerIdType,ownerIdNumber]` on the table `Owner` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `ownerIdType` to the `Owner` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Owner_OwnerIdType_ownerIdNumber_key";

-- AlterTable
ALTER TABLE "Owner" DROP COLUMN "OwnerIdType",
ADD COLUMN     "ownerIdType" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Owner_ownerIdType_ownerIdNumber_key" ON "Owner"("ownerIdType", "ownerIdNumber");
