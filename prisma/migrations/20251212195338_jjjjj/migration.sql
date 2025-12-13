-- DropForeignKey
ALTER TABLE "viewDocumentLog" DROP CONSTRAINT "viewDocumentLog_DocumentId_fkey";

-- AlterTable
ALTER TABLE "viewDocumentLog" ADD COLUMN     "titleDeedId" TEXT,
ALTER COLUMN "DocumentId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "viewDocumentLog" ADD CONSTRAINT "viewDocumentLog_DocumentId_fkey" FOREIGN KEY ("DocumentId") REFERENCES "Document"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "viewDocumentLog" ADD CONSTRAINT "viewDocumentLog_titleDeedId_fkey" FOREIGN KEY ("titleDeedId") REFERENCES "OwnerFolder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
