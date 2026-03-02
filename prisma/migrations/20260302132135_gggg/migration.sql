-- CreateTable
CREATE TABLE "ConsultancyRequestFormQuestionConfirmation" (
    "id" TEXT NOT NULL,
    "consultancyRequestId" TEXT NOT NULL,
    "confirmationQuestionId" TEXT NOT NULL,
    "fileType" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConsultancyRequestFormQuestionConfirmation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ConsultancyRequestFormQuestionConfirmation_createdAt_idx" ON "ConsultancyRequestFormQuestionConfirmation"("createdAt");

-- AddForeignKey
ALTER TABLE "ConsultancyRequestFormQuestionConfirmation" ADD CONSTRAINT "ConsultancyRequestFormQuestionConfirmation_consultancyRequ_fkey" FOREIGN KEY ("consultancyRequestId") REFERENCES "ConsultancyRequests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyRequestFormQuestionConfirmation" ADD CONSTRAINT "ConsultancyRequestFormQuestionConfirmation_confirmationQue_fkey" FOREIGN KEY ("confirmationQuestionId") REFERENCES "RequestFormConfirmationQuestion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
