-- AlterEnum
ALTER TYPE "vipRequestStatus" ADD VALUE 'Rejected';

-- AlterTable
ALTER TABLE "VIPRequest" ADD COLUMN     "rejectReason" TEXT;
