/*
  Warnings:

  - Added the required column `newTitleDeed` to the `TransferRequest` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "TransferRequest" ADD COLUMN     "newTitleDeed" TEXT NOT NULL;
