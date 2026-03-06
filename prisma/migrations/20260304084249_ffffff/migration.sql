/*
  Warnings:

  - You are about to drop the column `branchId` on the `VIPRequest` table. All the data in the column will be lost.
  - You are about to drop the column `endTime` on the `VIPRequest` table. All the data in the column will be lost.
  - Added the required column `height` to the `VIPRequest` table without a default value. This is not possible if the table is not empty.
  - Added the required column `weight` to the `VIPRequest` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "rescheduleStatus" AS ENUM ('Created', 'Approved', 'Rejected');

-- DropForeignKey
ALTER TABLE "VIPRequest" DROP CONSTRAINT "VIPRequest_branchId_fkey";

-- AlterTable
ALTER TABLE "VIPRequest" DROP COLUMN "branchId",
DROP COLUMN "endTime",
ADD COLUMN     "appointmentType" TEXT[],
ADD COLUMN     "height" INTEGER NOT NULL,
ADD COLUMN     "weight" INTEGER NOT NULL,
ALTER COLUMN "drugAllergy" DROP NOT NULL,
ALTER COLUMN "ongoingTreatment" DROP NOT NULL;

-- CreateTable
CREATE TABLE "vipRequestAttachments" (
    "id" TEXT NOT NULL,
    "VIPRequestid" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileType" "fileType" NOT NULL,
    "description" TEXT,

    CONSTRAINT "vipRequestAttachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vipRequestReschedule" (
    "id" TEXT NOT NULL,
    "VIPRequestid" TEXT NOT NULL,
    "rescheduleStartTime" TIME NOT NULL,
    "rescheduleDate" TIMESTAMP(3) NOT NULL,
    "rescheduleReason" TEXT NOT NULL,
    "doneById" TEXT,

    CONSTRAINT "vipRequestReschedule_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "vipRequestAttachments" ADD CONSTRAINT "vipRequestAttachments_VIPRequestid_fkey" FOREIGN KEY ("VIPRequestid") REFERENCES "VIPRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vipRequestReschedule" ADD CONSTRAINT "vipRequestReschedule_VIPRequestid_fkey" FOREIGN KEY ("VIPRequestid") REFERENCES "VIPRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vipRequestReschedule" ADD CONSTRAINT "vipRequestReschedule_doneById_fkey" FOREIGN KEY ("doneById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
