/*
  Warnings:

  - The values [EXECUTED] on the enum `RequestStatus` will be removed. If these variants are still used in the database, this will fail.
  - Added the required column `requestType` to the `ChangeRequest` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ChangingOwnerFolderType" AS ENUM ('TRANSFER', 'MODIFICATION');

-- AlterEnum
BEGIN;
CREATE TYPE "RequestStatus_new" AS ENUM ('CREATED', 'SUBMITTED', 'APPROVED_SUBCITY', 'APPROVED_CENTRAL', 'REJECTED');
ALTER TABLE "public"."ChangeRequest" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "public"."RequestDetail" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "ChangeRequest" ALTER COLUMN "status" TYPE "RequestStatus_new" USING ("status"::text::"RequestStatus_new");
ALTER TABLE "RequestDetail" ALTER COLUMN "status" TYPE "RequestStatus_new" USING ("status"::text::"RequestStatus_new");
ALTER TYPE "RequestStatus" RENAME TO "RequestStatus_old";
ALTER TYPE "RequestStatus_new" RENAME TO "RequestStatus";
DROP TYPE "public"."RequestStatus_old";
ALTER TABLE "ChangeRequest" ALTER COLUMN "status" SET DEFAULT 'CREATED';
ALTER TABLE "RequestDetail" ALTER COLUMN "status" SET DEFAULT 'CREATED';
COMMIT;

-- AlterTable
ALTER TABLE "ChangeRequest" ADD COLUMN     "requestType" "ChangingOwnerFolderType" NOT NULL;
