/*
  Warnings:

  - The values [Forwarded] on the enum `vipRequestStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "vipRequestStatus_new" AS ENUM ('Submitted', 'Accepted', 'Appointed', 'Started', 'Holded', 'Closed');
ALTER TABLE "public"."VIPRequest" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "VIPRequest" ALTER COLUMN "status" TYPE "vipRequestStatus_new" USING ("status"::text::"vipRequestStatus_new");
ALTER TYPE "vipRequestStatus" RENAME TO "vipRequestStatus_old";
ALTER TYPE "vipRequestStatus_new" RENAME TO "vipRequestStatus";
DROP TYPE "public"."vipRequestStatus_old";
ALTER TABLE "VIPRequest" ALTER COLUMN "status" SET DEFAULT 'Submitted';
COMMIT;

-- AlterTable
ALTER TABLE "VIPRequest" ADD COLUMN     "endTime" TIME,
ADD COLUMN     "startTime" TIME;
