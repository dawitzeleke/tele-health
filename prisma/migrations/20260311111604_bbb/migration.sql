/*
  Warnings:

  - You are about to drop the column `file` on the `ConsultancyRequestInvestigationAttachments` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ConsultancyRequestInvestigationAttachments" DROP COLUMN "file",
ADD COLUMN     "storageKey" TEXT;

-- CreateTable
CREATE TABLE "PatientVIPswitchingHistory" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "madeVIPById" TEXT NOT NULL,
    "madeVIPRemark" TEXT NOT NULL,
    "madeVIPRemarkAttachment" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PatientVIPswitchingHistory_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "PatientVIPswitchingHistory" ADD CONSTRAINT "PatientVIPswitchingHistory_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientVIPswitchingHistory" ADD CONSTRAINT "PatientVIPswitchingHistory_madeVIPById_fkey" FOREIGN KEY ("madeVIPById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
