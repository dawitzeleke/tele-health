/*
  Warnings:

  - You are about to drop the column `isDeleted` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `phone` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `subcityId` on the `User` table. All the data in the column will be lost.
  - You are about to drop the `Actions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Audit` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ChangeRequest` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Document` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `DocumentCategory` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Folder` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `LegalizingNotification` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `LegalizingRequest` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Otp` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Owner` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `OwnerFolder` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `OwnershipChange` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RaisedIssue` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Subcity` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `TitleDeedPurpose` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `TransferNotification` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `TransferRequest` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Woreda` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_DocumentCategoryToLegalizingRequest` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_OwnershipChangeToUser` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `viewDocumentLog` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[email]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `email` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fullName` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `gender` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `phoneNumber` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('Male', 'Female');

-- CreateEnum
CREATE TYPE "BloodGroup" AS ENUM ('A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE', 'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE');

-- CreateEnum
CREATE TYPE "ConsultancyRequestStatus" AS ENUM ('Created', 'Submitted', 'Assigned', 'LabRequested', 'LabResultSubmitted', 'Completed');

-- CreateEnum
CREATE TYPE "FormFieldTypes" AS ENUM ('Text', 'TextArea', 'Number', 'Option', 'Radio', 'CheckBox', 'MultiSelect', 'File');

-- CreateEnum
CREATE TYPE "Days" AS ENUM ('Monday', 'Teusday', 'Wednesday', 'Thrusday', 'Friday', 'Saturday', 'Sunday');

-- CreateEnum
CREATE TYPE "vipChatRequestStatus" AS ENUM ('Booked', 'Rejected', 'Confirmed', 'Started', 'Closed');

-- CreateEnum
CREATE TYPE "messageType" AS ENUM ('Text', 'File');

-- CreateEnum
CREATE TYPE "fileType" AS ENUM ('Img', 'Pdf', 'Video', 'Audio');

-- CreateEnum
CREATE TYPE "vipRequestType" AS ENUM ('Personal', 'Family');

-- CreateEnum
CREATE TYPE "vipRequestStatus" AS ENUM ('Submitted', 'Accepted', 'Forwarded', 'Appointed', 'Closed');

-- DropForeignKey
ALTER TABLE "Actions" DROP CONSTRAINT "Actions_createdById_fkey";

-- DropForeignKey
ALTER TABLE "Audit" DROP CONSTRAINT "Audit_createdBy_fkey";

-- DropForeignKey
ALTER TABLE "ChangeRequest" DROP CONSTRAINT "ChangeRequest_assignedToId_fkey";

-- DropForeignKey
ALTER TABLE "ChangeRequest" DROP CONSTRAINT "ChangeRequest_centralAdminId_fkey";

-- DropForeignKey
ALTER TABLE "ChangeRequest" DROP CONSTRAINT "ChangeRequest_ownerFolderId_fkey";

-- DropForeignKey
ALTER TABLE "ChangeRequest" DROP CONSTRAINT "ChangeRequest_raisedIssueId_fkey";

-- DropForeignKey
ALTER TABLE "ChangeRequest" DROP CONSTRAINT "ChangeRequest_requestedById_fkey";

-- DropForeignKey
ALTER TABLE "ChangeRequest" DROP CONSTRAINT "ChangeRequest_subcityAdminId_fkey";

-- DropForeignKey
ALTER TABLE "Document" DROP CONSTRAINT "Document_changeRequestId_fkey";

-- DropForeignKey
ALTER TABLE "Document" DROP CONSTRAINT "Document_createdById_fkey";

-- DropForeignKey
ALTER TABLE "Document" DROP CONSTRAINT "Document_folderId_fkey";

-- DropForeignKey
ALTER TABLE "Document" DROP CONSTRAINT "Document_ownerFolderId_fkey";

-- DropForeignKey
ALTER TABLE "DocumentCategory" DROP CONSTRAINT "DocumentCategory_createdById_fkey";

-- DropForeignKey
ALTER TABLE "DocumentCategory" DROP CONSTRAINT "DocumentCategory_updateById_fkey";

-- DropForeignKey
ALTER TABLE "Folder" DROP CONSTRAINT "Folder_changeRequestId_fkey";

-- DropForeignKey
ALTER TABLE "Folder" DROP CONSTRAINT "Folder_createdById_fkey";

-- DropForeignKey
ALTER TABLE "Folder" DROP CONSTRAINT "Folder_ownerFolderId_fkey";

-- DropForeignKey
ALTER TABLE "Folder" DROP CONSTRAINT "Folder_parentId_fkey";

-- DropForeignKey
ALTER TABLE "LegalizingRequest" DROP CONSTRAINT "LegalizingRequest_documentCategoryId_fkey";

-- DropForeignKey
ALTER TABLE "LegalizingRequest" DROP CONSTRAINT "LegalizingRequest_ownerFolderId_fkey";

-- DropForeignKey
ALTER TABLE "LegalizingRequest" DROP CONSTRAINT "LegalizingRequest_prevDocumentCategoryId_fkey";

-- DropForeignKey
ALTER TABLE "LegalizingRequest" DROP CONSTRAINT "LegalizingRequest_purposeId_fkey";

-- DropForeignKey
ALTER TABLE "Otp" DROP CONSTRAINT "Otp_userId_fkey";

-- DropForeignKey
ALTER TABLE "Owner" DROP CONSTRAINT "Owner_createdById_fkey";

-- DropForeignKey
ALTER TABLE "Owner" DROP CONSTRAINT "Owner_updateById_fkey";

-- DropForeignKey
ALTER TABLE "OwnerFolder" DROP CONSTRAINT "OwnerFolder_centralAdminId_fkey";

-- DropForeignKey
ALTER TABLE "OwnerFolder" DROP CONSTRAINT "OwnerFolder_createdById_fkey";

-- DropForeignKey
ALTER TABLE "OwnerFolder" DROP CONSTRAINT "OwnerFolder_documentCategoryId_fkey";

-- DropForeignKey
ALTER TABLE "OwnerFolder" DROP CONSTRAINT "OwnerFolder_ownerId_fkey";

-- DropForeignKey
ALTER TABLE "OwnerFolder" DROP CONSTRAINT "OwnerFolder_previousOwnerFolderId_fkey";

-- DropForeignKey
ALTER TABLE "OwnerFolder" DROP CONSTRAINT "OwnerFolder_purposeId_fkey";

-- DropForeignKey
ALTER TABLE "OwnerFolder" DROP CONSTRAINT "OwnerFolder_subcityAdminId_fkey";

-- DropForeignKey
ALTER TABLE "OwnerFolder" DROP CONSTRAINT "OwnerFolder_woredaId_fkey";

-- DropForeignKey
ALTER TABLE "OwnershipChange" DROP CONSTRAINT "OwnershipChange_createdById_fkey";

-- DropForeignKey
ALTER TABLE "OwnershipChange" DROP CONSTRAINT "OwnershipChange_newOwnerId_fkey";

-- DropForeignKey
ALTER TABLE "OwnershipChange" DROP CONSTRAINT "OwnershipChange_performedById_fkey";

-- DropForeignKey
ALTER TABLE "OwnershipChange" DROP CONSTRAINT "OwnershipChange_previousOwnerId_fkey";

-- DropForeignKey
ALTER TABLE "Subcity" DROP CONSTRAINT "Subcity_createdById_fkey";

-- DropForeignKey
ALTER TABLE "Subcity" DROP CONSTRAINT "Subcity_updateById_fkey";

-- DropForeignKey
ALTER TABLE "TitleDeedPurpose" DROP CONSTRAINT "TitleDeedPurpose_createdById_fkey";

-- DropForeignKey
ALTER TABLE "TransferRequest" DROP CONSTRAINT "TransferRequest_documentId_fkey";

-- DropForeignKey
ALTER TABLE "TransferRequest" DROP CONSTRAINT "TransferRequest_ownerFolderId_fkey";

-- DropForeignKey
ALTER TABLE "TransferRequest" DROP CONSTRAINT "TransferRequest_purposeId_fkey";

-- DropForeignKey
ALTER TABLE "TransferRequest" DROP CONSTRAINT "TransferRequest_transferTo_fkey";

-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_subcityId_fkey";

-- DropForeignKey
ALTER TABLE "Woreda" DROP CONSTRAINT "Woreda_createdById_fkey";

-- DropForeignKey
ALTER TABLE "Woreda" DROP CONSTRAINT "Woreda_subcityId_fkey";

-- DropForeignKey
ALTER TABLE "Woreda" DROP CONSTRAINT "Woreda_updateById_fkey";

-- DropForeignKey
ALTER TABLE "_DocumentCategoryToLegalizingRequest" DROP CONSTRAINT "_DocumentCategoryToLegalizingRequest_A_fkey";

-- DropForeignKey
ALTER TABLE "_DocumentCategoryToLegalizingRequest" DROP CONSTRAINT "_DocumentCategoryToLegalizingRequest_B_fkey";

-- DropForeignKey
ALTER TABLE "_OwnershipChangeToUser" DROP CONSTRAINT "_OwnershipChangeToUser_A_fkey";

-- DropForeignKey
ALTER TABLE "_OwnershipChangeToUser" DROP CONSTRAINT "_OwnershipChangeToUser_B_fkey";

-- DropForeignKey
ALTER TABLE "viewDocumentLog" DROP CONSTRAINT "viewDocumentLog_DocumentId_fkey";

-- DropForeignKey
ALTER TABLE "viewDocumentLog" DROP CONSTRAINT "viewDocumentLog_titleDeedId_fkey";

-- DropForeignKey
ALTER TABLE "viewDocumentLog" DROP CONSTRAINT "viewDocumentLog_viewedById_fkey";

-- DropIndex
DROP INDEX "User_createdAt_idx";

-- DropIndex
DROP INDEX "User_isDeleted_idx";

-- DropIndex
DROP INDEX "User_roleId_idx";

-- DropIndex
DROP INDEX "User_subcityId_idx";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "isDeleted",
DROP COLUMN "name",
DROP COLUMN "phone",
DROP COLUMN "subcityId",
ADD COLUMN     "branchId" TEXT,
ADD COLUMN     "consultancyServiceId" TEXT,
ADD COLUMN     "email" TEXT NOT NULL,
ADD COLUMN     "fullName" TEXT NOT NULL,
ADD COLUMN     "gender" "Gender" NOT NULL,
ADD COLUMN     "phoneNumber" TEXT NOT NULL;

-- DropTable
DROP TABLE "Actions";

-- DropTable
DROP TABLE "Audit";

-- DropTable
DROP TABLE "ChangeRequest";

-- DropTable
DROP TABLE "Document";

-- DropTable
DROP TABLE "DocumentCategory";

-- DropTable
DROP TABLE "Folder";

-- DropTable
DROP TABLE "LegalizingNotification";

-- DropTable
DROP TABLE "LegalizingRequest";

-- DropTable
DROP TABLE "Otp";

-- DropTable
DROP TABLE "Owner";

-- DropTable
DROP TABLE "OwnerFolder";

-- DropTable
DROP TABLE "OwnershipChange";

-- DropTable
DROP TABLE "RaisedIssue";

-- DropTable
DROP TABLE "Subcity";

-- DropTable
DROP TABLE "TitleDeedPurpose";

-- DropTable
DROP TABLE "TransferNotification";

-- DropTable
DROP TABLE "TransferRequest";

-- DropTable
DROP TABLE "Woreda";

-- DropTable
DROP TABLE "_DocumentCategoryToLegalizingRequest";

-- DropTable
DROP TABLE "_OwnershipChangeToUser";

-- DropTable
DROP TABLE "viewDocumentLog";

-- DropEnum
DROP TYPE "CategoryType";

-- DropEnum
DROP TYPE "ChangingOwnerFolderType";

-- DropEnum
DROP TYPE "DocumentStatus";

-- DropEnum
DROP TYPE "OwnerFolderStatus";

-- DropEnum
DROP TYPE "OwnerIdType";

-- DropEnum
DROP TYPE "OwnerType";

-- DropEnum
DROP TYPE "RequestStatus";

-- DropEnum
DROP TYPE "RequestType";

-- DropEnum
DROP TYPE "TransferType";

-- CreateTable
CREATE TABLE "Region" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdById" TEXT,
    "updateById" TEXT,

    CONSTRAINT "Region_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HealthCareBranchs" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "regionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdById" TEXT,
    "updateById" TEXT,

    CONSTRAINT "HealthCareBranchs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "sentForId" TEXT NOT NULL,
    "isSeen" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpecialistAvailableTime" (
    "id" TEXT NOT NULL,
    "specialistId" TEXT NOT NULL,
    "startTime" TIME NOT NULL,
    "endTime" TIME NOT NULL,
    "day" "Days" NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SpecialistAvailableTime_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsultancyServices" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "proficiency" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConsultancyServices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RequestFormConfirmationQuestion" (
    "id" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RequestFormConfirmationQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RequestForm" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "fieldType" "FormFieldTypes" NOT NULL,
    "createdById" TEXT NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RequestForm_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RequestFormOptions" (
    "id" TEXT NOT NULL,
    "optionName" TEXT NOT NULL,
    "requestFormId" TEXT NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RequestFormOptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsultancyRequestSections" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "createdById" TEXT NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConsultancyRequestSections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsultancyServiceSectionForms" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "formId" TEXT NOT NULL,
    "consultancyServiceId" TEXT NOT NULL,
    "confirmationQuestionId" TEXT,
    "order" INTEGER NOT NULL DEFAULT 1,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "isRequired" BOOLEAN NOT NULL DEFAULT true,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConsultancyServiceSectionForms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Investigations" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "parentInvestgationId" TEXT,
    "isLastForm" BOOLEAN NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Investigations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Patients" (
    "id" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "middleName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "primaryDoctor" TEXT NOT NULL,
    "dob" TIMESTAMP(3) NOT NULL,
    "gender" "Gender" NOT NULL,
    "regionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "branchId" TEXT NOT NULL,
    "zone" TEXT NOT NULL,
    "woreda" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Patients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsultancyRequests" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "branchId" TEXT NOT NULL,
    "consultancyServiceId" TEXT NOT NULL,
    "requestStatus" "ConsultancyRequestStatus" NOT NULL DEFAULT 'Created',
    "specialistAssignedToId" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "prescriptionDiagnosis" TEXT,
    "prescriptionRecommendation" TEXT,
    "prescriptionRefrerral" TEXT,
    "prescriptionDrug" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConsultancyRequests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsultancyRequestFormData" (
    "id" TEXT NOT NULL,
    "consultancyRequestId" TEXT NOT NULL,
    "sectionFormId" TEXT NOT NULL,
    "formData" TEXT,
    "fileType" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConsultancyRequestFormData_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsultancyRequestInvestigations" (
    "id" TEXT NOT NULL,
    "consultancyRequestId" TEXT NOT NULL,
    "investigationId" TEXT NOT NULL,
    "requestDescription" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "resultSubmittedById" TEXT,
    "resultDescription" TEXT,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConsultancyRequestInvestigations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsultancyRequestInvestigationAttachments" (
    "id" TEXT NOT NULL,
    "consultancyRequestInvestigationId" TEXT NOT NULL,
    "fileType" TEXT NOT NULL,
    "file" TEXT NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConsultancyRequestInvestigationAttachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VIPRequest" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "vipRequestType" "vipRequestType" NOT NULL,
    "firstName" TEXT,
    "middleName" TEXT,
    "lastName" TEXT,
    "dob" TIMESTAMP(3),
    "gender" "Gender",
    "whatDoYouWant" TEXT NOT NULL,
    "drugAllergy" TEXT NOT NULL,
    "ongoingTreatment" TEXT NOT NULL,
    "assignedGpId" TEXT,
    "specialistId" TEXT,
    "consultancyServiceId" TEXT,
    "isSpecialistChatStarted" BOOLEAN NOT NULL DEFAULT false,
    "isGpuChatStarted" BOOLEAN NOT NULL DEFAULT false,
    "status" "vipRequestStatus" NOT NULL DEFAULT 'Submitted',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VIPRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chatMessages" (
    "id" TEXT NOT NULL,
    "VIPRequestid" TEXT NOT NULL,
    "sentById" TEXT NOT NULL,
    "replyToId" TEXT,
    "messageType" "messageType" NOT NULL,
    "message" TEXT,
    "fileType" "fileType",
    "isSeen" BOOLEAN NOT NULL DEFAULT false,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chatMessages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_RoleToUser" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_RoleToUser_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_consultsOn" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_consultsOn_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "Region_createdById_idx" ON "Region"("createdById");

-- CreateIndex
CREATE INDEX "Region_updateById_idx" ON "Region"("updateById");

-- CreateIndex
CREATE INDEX "Region_createdAt_idx" ON "Region"("createdAt");

-- CreateIndex
CREATE INDEX "HealthCareBranchs_createdById_idx" ON "HealthCareBranchs"("createdById");

-- CreateIndex
CREATE INDEX "HealthCareBranchs_updateById_idx" ON "HealthCareBranchs"("updateById");

-- CreateIndex
CREATE INDEX "HealthCareBranchs_createdAt_idx" ON "HealthCareBranchs"("createdAt");

-- CreateIndex
CREATE INDEX "Notification_createdAt_idx" ON "Notification"("createdAt");

-- CreateIndex
CREATE INDEX "SpecialistAvailableTime_createdAt_idx" ON "SpecialistAvailableTime"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ConsultancyServices_name_key" ON "ConsultancyServices"("name");

-- CreateIndex
CREATE INDEX "ConsultancyServices_createdAt_idx" ON "ConsultancyServices"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "RequestFormConfirmationQuestion_question_key" ON "RequestFormConfirmationQuestion"("question");

-- CreateIndex
CREATE INDEX "RequestFormConfirmationQuestion_createdAt_idx" ON "RequestFormConfirmationQuestion"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "RequestForm_label_key" ON "RequestForm"("label");

-- CreateIndex
CREATE INDEX "RequestForm_createdAt_idx" ON "RequestForm"("createdAt");

-- CreateIndex
CREATE INDEX "RequestFormOptions_createdAt_idx" ON "RequestFormOptions"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ConsultancyRequestSections_name_key" ON "ConsultancyRequestSections"("name");

-- CreateIndex
CREATE INDEX "ConsultancyRequestSections_createdAt_idx" ON "ConsultancyRequestSections"("createdAt");

-- CreateIndex
CREATE INDEX "ConsultancyServiceSectionForms_createdAt_idx" ON "ConsultancyServiceSectionForms"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Investigations_name_key" ON "Investigations"("name");

-- CreateIndex
CREATE INDEX "Investigations_createdAt_idx" ON "Investigations"("createdAt");

-- CreateIndex
CREATE INDEX "Patients_createdAt_idx" ON "Patients"("createdAt");

-- CreateIndex
CREATE INDEX "ConsultancyRequests_createdAt_idx" ON "ConsultancyRequests"("createdAt");

-- CreateIndex
CREATE INDEX "ConsultancyRequestFormData_createdAt_idx" ON "ConsultancyRequestFormData"("createdAt");

-- CreateIndex
CREATE INDEX "ConsultancyRequestInvestigations_createdAt_idx" ON "ConsultancyRequestInvestigations"("createdAt");

-- CreateIndex
CREATE INDEX "ConsultancyRequestInvestigationAttachments_createdAt_idx" ON "ConsultancyRequestInvestigationAttachments"("createdAt");

-- CreateIndex
CREATE INDEX "VIPRequest_createdAt_idx" ON "VIPRequest"("createdAt");

-- CreateIndex
CREATE INDEX "chatMessages_createdAt_idx" ON "chatMessages"("createdAt");

-- CreateIndex
CREATE INDEX "_RoleToUser_B_index" ON "_RoleToUser"("B");

-- CreateIndex
CREATE INDEX "_consultsOn_B_index" ON "_consultsOn"("B");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- AddForeignKey
ALTER TABLE "Region" ADD CONSTRAINT "Region_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Region" ADD CONSTRAINT "Region_updateById_fkey" FOREIGN KEY ("updateById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HealthCareBranchs" ADD CONSTRAINT "HealthCareBranchs_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HealthCareBranchs" ADD CONSTRAINT "HealthCareBranchs_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HealthCareBranchs" ADD CONSTRAINT "HealthCareBranchs_updateById_fkey" FOREIGN KEY ("updateById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "HealthCareBranchs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_consultancyServiceId_fkey" FOREIGN KEY ("consultancyServiceId") REFERENCES "ConsultancyServices"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_sentForId_fkey" FOREIGN KEY ("sentForId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpecialistAvailableTime" ADD CONSTRAINT "SpecialistAvailableTime_specialistId_fkey" FOREIGN KEY ("specialistId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpecialistAvailableTime" ADD CONSTRAINT "SpecialistAvailableTime_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyServices" ADD CONSTRAINT "ConsultancyServices_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RequestFormConfirmationQuestion" ADD CONSTRAINT "RequestFormConfirmationQuestion_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RequestForm" ADD CONSTRAINT "RequestForm_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RequestFormOptions" ADD CONSTRAINT "RequestFormOptions_requestFormId_fkey" FOREIGN KEY ("requestFormId") REFERENCES "RequestForm"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RequestFormOptions" ADD CONSTRAINT "RequestFormOptions_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyRequestSections" ADD CONSTRAINT "ConsultancyRequestSections_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyServiceSectionForms" ADD CONSTRAINT "ConsultancyServiceSectionForms_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "ConsultancyRequestSections"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyServiceSectionForms" ADD CONSTRAINT "ConsultancyServiceSectionForms_formId_fkey" FOREIGN KEY ("formId") REFERENCES "RequestForm"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyServiceSectionForms" ADD CONSTRAINT "ConsultancyServiceSectionForms_consultancyServiceId_fkey" FOREIGN KEY ("consultancyServiceId") REFERENCES "ConsultancyServices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyServiceSectionForms" ADD CONSTRAINT "ConsultancyServiceSectionForms_confirmationQuestionId_fkey" FOREIGN KEY ("confirmationQuestionId") REFERENCES "RequestFormConfirmationQuestion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyServiceSectionForms" ADD CONSTRAINT "ConsultancyServiceSectionForms_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Investigations" ADD CONSTRAINT "Investigations_parentInvestgationId_fkey" FOREIGN KEY ("parentInvestgationId") REFERENCES "Investigations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Investigations" ADD CONSTRAINT "Investigations_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Patients" ADD CONSTRAINT "Patients_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Patients" ADD CONSTRAINT "Patients_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Patients" ADD CONSTRAINT "Patients_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "HealthCareBranchs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Patients" ADD CONSTRAINT "Patients_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyRequests" ADD CONSTRAINT "ConsultancyRequests_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyRequests" ADD CONSTRAINT "ConsultancyRequests_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "HealthCareBranchs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyRequests" ADD CONSTRAINT "ConsultancyRequests_consultancyServiceId_fkey" FOREIGN KEY ("consultancyServiceId") REFERENCES "ConsultancyServices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyRequests" ADD CONSTRAINT "ConsultancyRequests_specialistAssignedToId_fkey" FOREIGN KEY ("specialistAssignedToId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyRequests" ADD CONSTRAINT "ConsultancyRequests_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyRequestFormData" ADD CONSTRAINT "ConsultancyRequestFormData_consultancyRequestId_fkey" FOREIGN KEY ("consultancyRequestId") REFERENCES "ConsultancyRequests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyRequestFormData" ADD CONSTRAINT "ConsultancyRequestFormData_sectionFormId_fkey" FOREIGN KEY ("sectionFormId") REFERENCES "ConsultancyServiceSectionForms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyRequestInvestigations" ADD CONSTRAINT "ConsultancyRequestInvestigations_consultancyRequestId_fkey" FOREIGN KEY ("consultancyRequestId") REFERENCES "ConsultancyRequests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyRequestInvestigations" ADD CONSTRAINT "ConsultancyRequestInvestigations_investigationId_fkey" FOREIGN KEY ("investigationId") REFERENCES "Investigations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyRequestInvestigations" ADD CONSTRAINT "ConsultancyRequestInvestigations_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyRequestInvestigations" ADD CONSTRAINT "ConsultancyRequestInvestigations_resultSubmittedById_fkey" FOREIGN KEY ("resultSubmittedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultancyRequestInvestigationAttachments" ADD CONSTRAINT "ConsultancyRequestInvestigationAttachments_consultancyRequ_fkey" FOREIGN KEY ("consultancyRequestInvestigationId") REFERENCES "ConsultancyRequestInvestigations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VIPRequest" ADD CONSTRAINT "VIPRequest_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VIPRequest" ADD CONSTRAINT "VIPRequest_assignedGpId_fkey" FOREIGN KEY ("assignedGpId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VIPRequest" ADD CONSTRAINT "VIPRequest_specialistId_fkey" FOREIGN KEY ("specialistId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VIPRequest" ADD CONSTRAINT "VIPRequest_consultancyServiceId_fkey" FOREIGN KEY ("consultancyServiceId") REFERENCES "ConsultancyServices"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chatMessages" ADD CONSTRAINT "chatMessages_VIPRequestid_fkey" FOREIGN KEY ("VIPRequestid") REFERENCES "VIPRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chatMessages" ADD CONSTRAINT "chatMessages_sentById_fkey" FOREIGN KEY ("sentById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chatMessages" ADD CONSTRAINT "chatMessages_replyToId_fkey" FOREIGN KEY ("replyToId") REFERENCES "chatMessages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RoleToUser" ADD CONSTRAINT "_RoleToUser_A_fkey" FOREIGN KEY ("A") REFERENCES "Role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RoleToUser" ADD CONSTRAINT "_RoleToUser_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_consultsOn" ADD CONSTRAINT "_consultsOn_A_fkey" FOREIGN KEY ("A") REFERENCES "RequestForm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_consultsOn" ADD CONSTRAINT "_consultsOn_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
