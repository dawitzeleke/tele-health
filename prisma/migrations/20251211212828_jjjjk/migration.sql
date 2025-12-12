-- CreateTable
CREATE TABLE "viewDocumentLog" (
    "id" TEXT NOT NULL,
    "viewerName" TEXT NOT NULL,
    "viewerId" TEXT,
    "DocumentId" TEXT NOT NULL,
    "viewedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "viewDocumentLog_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "viewDocumentLog" ADD CONSTRAINT "viewDocumentLog_DocumentId_fkey" FOREIGN KEY ("DocumentId") REFERENCES "Document"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "viewDocumentLog" ADD CONSTRAINT "viewDocumentLog_viewedById_fkey" FOREIGN KEY ("viewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
