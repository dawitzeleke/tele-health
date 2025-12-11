/*
  Warnings:

  - You are about to drop the `TitleDeedPupose` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "OwnerFolder" DROP CONSTRAINT "OwnerFolder_purposeId_fkey";

-- DropForeignKey
ALTER TABLE "TitleDeedPupose" DROP CONSTRAINT "TitleDeedPupose_createdById_fkey";

-- DropTable
DROP TABLE "TitleDeedPupose";

-- CreateTable
CREATE TABLE "TitleDeedPurpose" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TitleDeedPurpose_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TitleDeedPurpose_name_key" ON "TitleDeedPurpose"("name");

-- AddForeignKey
ALTER TABLE "TitleDeedPurpose" ADD CONSTRAINT "TitleDeedPurpose_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OwnerFolder" ADD CONSTRAINT "OwnerFolder_purposeId_fkey" FOREIGN KEY ("purposeId") REFERENCES "TitleDeedPurpose"("id") ON DELETE SET NULL ON UPDATE CASCADE;
