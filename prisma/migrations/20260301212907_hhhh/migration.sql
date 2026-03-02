-- DropForeignKey
ALTER TABLE "ConsultancyRequests" DROP CONSTRAINT "ConsultancyRequests_specialistAssignedToId_fkey";

-- AlterTable
ALTER TABLE "ConsultancyRequests" ALTER COLUMN "specialistAssignedToId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "ConsultancyRequests" ADD CONSTRAINT "ConsultancyRequests_specialistAssignedToId_fkey" FOREIGN KEY ("specialistAssignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
