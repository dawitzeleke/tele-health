-- CreateTable
CREATE TABLE "OwnerFolderComments" (
    "id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "comment" TEXT,
    "modelName" TEXT NOT NULL,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OwnerFolderComments_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "OwnerFolderComments" ADD CONSTRAINT "OwnerFolderComments_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
