/*
  Warnings:

  - You are about to drop the column `purpose` on the `OwnerFolder` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "OwnerFolder" DROP COLUMN "purpose",
ADD COLUMN     "purposeId" TEXT;

-- DropEnum
DROP TYPE "TitleDeedPurpose";

-- CreateTable
CREATE TABLE "TitleDeedPupose" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TitleDeedPupose_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TitleDeedPupose_name_key" ON "TitleDeedPupose"("name");

-- AddForeignKey
ALTER TABLE "TitleDeedPupose" ADD CONSTRAINT "TitleDeedPupose_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OwnerFolder" ADD CONSTRAINT "OwnerFolder_purposeId_fkey" FOREIGN KEY ("purposeId") REFERENCES "TitleDeedPupose"("id") ON DELETE SET NULL ON UPDATE CASCADE;
