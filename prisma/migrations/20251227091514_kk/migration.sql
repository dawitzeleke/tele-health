/*
  Warnings:

  - You are about to drop the `_AuditToUser` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_AuditToUser" DROP CONSTRAINT "_AuditToUser_A_fkey";

-- DropForeignKey
ALTER TABLE "_AuditToUser" DROP CONSTRAINT "_AuditToUser_B_fkey";

-- DropTable
DROP TABLE "_AuditToUser";

-- AddForeignKey
ALTER TABLE "Audit" ADD CONSTRAINT "Audit_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
