/*
  Warnings:

  - You are about to drop the column `newTitleDeed` on the `TransferRequest` table. All the data in the column will be lost.
  - Added the required column `newTitleDeedFile` to the `TransferRequest` table without a default value. This is not possible if the table is not empty.
  - Added the required column `newTitleDeedNum` to the `TransferRequest` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "TransferRequest" DROP COLUMN "newTitleDeed",
ADD COLUMN     "newTitleDeedFile" TEXT NOT NULL,
ADD COLUMN     "newTitleDeedNum" TEXT NOT NULL;
