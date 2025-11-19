/*
  Warnings:

  - Added the required column `category` to the `Permission` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Permission" ADD COLUMN     "category" TEXT NOT NULL;
