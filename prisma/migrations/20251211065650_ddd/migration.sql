/*
  Warnings:

  - The `purpose` column on the `OwnerFolder` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "TitleDeedPurpose" AS ENUM ('RELIGION', 'INDIVIDUAL', 'ORGANIZATION');

-- AlterTable
ALTER TABLE "OwnerFolder" DROP COLUMN "purpose",
ADD COLUMN     "purpose" "TitleDeedPurpose";
