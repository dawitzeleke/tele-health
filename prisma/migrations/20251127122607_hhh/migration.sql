/*
  Warnings:

  - The values [COURT_ADECISION] on the enum `TransferType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "TransferType_new" AS ENUM ('SALE', 'INHERIT', 'GIFT', 'SHARING', 'INKIND_CONTRIBUTION', 'ARAJ', 'COURT_DECISION');
ALTER TABLE "TransferRequest" ALTER COLUMN "transferType" TYPE "TransferType_new" USING ("transferType"::text::"TransferType_new");
ALTER TYPE "TransferType" RENAME TO "TransferType_old";
ALTER TYPE "TransferType_new" RENAME TO "TransferType";
DROP TYPE "public"."TransferType_old";
COMMIT;
