/*
  Warnings:

  - Added the required column `issueRefNo` to the `LegalizingNotification` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "LegalizingNotification" ADD COLUMN     "issueRefNo" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "Audit_modelName_recordId_idx" ON "Audit"("modelName", "recordId");
