-- AlterTable
ALTER TABLE "VIPRequest" ADD COLUMN     "endTime" TIME,
ALTER COLUMN "height" DROP NOT NULL,
ALTER COLUMN "weight" DROP NOT NULL;

-- CreateTable
CREATE TABLE "PCPSpecialistChat" (
    "id" TEXT NOT NULL,
    "consultancyRequestId" TEXT NOT NULL,
    "sentById" TEXT NOT NULL,
    "replyToId" TEXT,
    "messageType" "messageType" NOT NULL,
    "message" TEXT,
    "fileType" "fileType",
    "storageKey" TEXT,
    "isSeen" BOOLEAN NOT NULL DEFAULT false,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PCPSpecialistChat_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PCPSpecialistChat_createdAt_idx" ON "PCPSpecialistChat"("createdAt");

-- AddForeignKey
ALTER TABLE "PCPSpecialistChat" ADD CONSTRAINT "PCPSpecialistChat_consultancyRequestId_fkey" FOREIGN KEY ("consultancyRequestId") REFERENCES "ConsultancyRequests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PCPSpecialistChat" ADD CONSTRAINT "PCPSpecialistChat_sentById_fkey" FOREIGN KEY ("sentById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PCPSpecialistChat" ADD CONSTRAINT "PCPSpecialistChat_replyToId_fkey" FOREIGN KEY ("replyToId") REFERENCES "PCPSpecialistChat"("id") ON DELETE SET NULL ON UPDATE CASCADE;
