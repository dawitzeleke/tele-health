-- AddForeignKey
ALTER TABLE "TransferRequest" ADD CONSTRAINT "TransferRequest_transferTo_fkey" FOREIGN KEY ("transferTo") REFERENCES "Owner"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
