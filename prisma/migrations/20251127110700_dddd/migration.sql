/*
  Warnings:

  - You are about to drop the `OwnerFolderComments` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "OwnerFolderComments" DROP CONSTRAINT "OwnerFolderComments_createdById_fkey";

-- DropTable
DROP TABLE "OwnerFolderComments";

-- CreateTable
CREATE TABLE "Actions" (
    "id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "comment" TEXT,
    "modelName" TEXT NOT NULL,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Actions_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Actions" ADD CONSTRAINT "Actions_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
