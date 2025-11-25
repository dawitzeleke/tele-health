-- AlterTable
ALTER TABLE "OwnerFolder" ADD COLUMN     "previousOwnerFolderId" TEXT,
ADD COLUMN     "titleDeed" TEXT;

-- AddForeignKey
ALTER TABLE "OwnerFolder" ADD CONSTRAINT "OwnerFolder_previousOwnerFolderId_fkey" FOREIGN KEY ("previousOwnerFolderId") REFERENCES "OwnerFolder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
