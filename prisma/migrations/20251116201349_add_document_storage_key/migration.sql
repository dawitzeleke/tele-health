/*
  Warnings:

  - Added the required column `storageKey` to the `Document` table without a default value. This is not possible if the table is not empty.
  - Added the required column `storageKey` to the `DocumentVersion` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "storageKey" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "DocumentVersion" ADD COLUMN     "storageKey" TEXT NOT NULL;
