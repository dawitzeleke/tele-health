-- CreateTable
CREATE TABLE "LegalizingRequest" (
    "id" TEXT NOT NULL,
    "requestedById" TEXT NOT NULL,
    "ownerFolderId" TEXT NOT NULL,
    "titleDeedFile" TEXT NOT NULL,
    "titleDeedNum" TEXT NOT NULL,
    "serialNum" TEXT NOT NULL,
    "documentCategoryId" TEXT NOT NULL,
    "subcityAdminId" TEXT,
    "centralAdminId" TEXT,
    "description" TEXT,
    "purposeId" TEXT NOT NULL,
    "status" "RequestStatus" NOT NULL DEFAULT 'CREATED',
    "firstPointX" DOUBLE PRECISION NOT NULL,
    "firstPointY" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "reviewComment" TEXT,
    "approveComment" TEXT,

    CONSTRAINT "LegalizingRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LegalizingRequest_requestedById_idx" ON "LegalizingRequest"("requestedById");

-- CreateIndex
CREATE INDEX "LegalizingRequest_ownerFolderId_idx" ON "LegalizingRequest"("ownerFolderId");

-- CreateIndex
CREATE INDEX "LegalizingRequest_subcityAdminId_idx" ON "LegalizingRequest"("subcityAdminId");

-- CreateIndex
CREATE INDEX "LegalizingRequest_centralAdminId_idx" ON "LegalizingRequest"("centralAdminId");

-- CreateIndex
CREATE INDEX "LegalizingRequest_status_idx" ON "LegalizingRequest"("status");

-- CreateIndex
CREATE INDEX "LegalizingRequest_createdAt_idx" ON "LegalizingRequest"("createdAt");

-- AddForeignKey
ALTER TABLE "LegalizingRequest" ADD CONSTRAINT "LegalizingRequest_documentCategoryId_fkey" FOREIGN KEY ("documentCategoryId") REFERENCES "DocumentCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LegalizingRequest" ADD CONSTRAINT "LegalizingRequest_purposeId_fkey" FOREIGN KEY ("purposeId") REFERENCES "TitleDeedPurpose"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LegalizingRequest" ADD CONSTRAINT "LegalizingRequest_ownerFolderId_fkey" FOREIGN KEY ("ownerFolderId") REFERENCES "OwnerFolder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
