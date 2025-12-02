-- AlterEnum
ALTER TYPE "OwnerIdType" ADD VALUE 'DRIVING_LICENSE';

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "mimeType" TEXT;
