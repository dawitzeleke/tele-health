-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "ApprovalComment" TEXT,
ADD COLUMN     "VerificationComment" TEXT;

-- AlterTable
ALTER TABLE "OwnerFolder" ADD COLUMN     "ApprovalComment" TEXT,
ADD COLUMN     "VerificationComment" TEXT;
