-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_subcityId_fkey" FOREIGN KEY ("subcityId") REFERENCES "Subcity"("id") ON DELETE SET NULL ON UPDATE CASCADE;
