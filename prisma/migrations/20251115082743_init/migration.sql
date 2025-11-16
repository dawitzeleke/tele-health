/*
  Warnings:

  - You are about to drop the column `woredaId` on the `User` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "User_woredaId_idx";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "woredaId";
