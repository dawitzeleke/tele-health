/*
  Warnings:

  - Added the required column `name` to the `LegalizingRequest` table without a default value. This is not possible if the table is not empty.
  - Added the required column `prevDocumentCategoryId` to the `LegalizingRequest` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "LegalizingRequest" ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "notificationRef" TEXT,
ADD COLUMN     "prevDocumentCategoryId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "LegalizingNotification" (
    "id" TEXT NOT NULL,
    "ownerName" TEXT NOT NULL,
    "subcityName" TEXT NOT NULL,
    "woredaName" TEXT NOT NULL,
    "refNo" TEXT,
    "newTitleDeedNumber" TEXT NOT NULL,
    "newTitleDeedFile" TEXT NOT NULL,
    "serialNumber" TEXT,
    "newDocCategory" TEXT,
    "firstPointX" DOUBLE PRECISION NOT NULL,
    "firstPointY" DOUBLE PRECISION NOT NULL,
    "purpose" TEXT NOT NULL,
    "otherInfo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isNotified" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "LegalizingNotification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_DocumentCategoryToLegalizingRequest" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_DocumentCategoryToLegalizingRequest_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_DocumentCategoryToLegalizingRequest_B_index" ON "_DocumentCategoryToLegalizingRequest"("B");

-- AddForeignKey
ALTER TABLE "LegalizingRequest" ADD CONSTRAINT "LegalizingRequest_prevDocumentCategoryId_fkey" FOREIGN KEY ("prevDocumentCategoryId") REFERENCES "DocumentCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_DocumentCategoryToLegalizingRequest" ADD CONSTRAINT "_DocumentCategoryToLegalizingRequest_A_fkey" FOREIGN KEY ("A") REFERENCES "DocumentCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_DocumentCategoryToLegalizingRequest" ADD CONSTRAINT "_DocumentCategoryToLegalizingRequest_B_fkey" FOREIGN KEY ("B") REFERENCES "LegalizingRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
