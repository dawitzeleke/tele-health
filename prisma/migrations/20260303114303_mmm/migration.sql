-- DropForeignKey
ALTER TABLE "VIPRequest" DROP CONSTRAINT "VIPRequest_patientId_fkey";

-- AddForeignKey
ALTER TABLE "VIPRequest" ADD CONSTRAINT "VIPRequest_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
