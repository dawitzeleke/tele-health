/*
  Warnings:

  - Added the required column `rowId` to the `Actions` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Actions" ADD COLUMN     "rowId" TEXT NOT NULL;
