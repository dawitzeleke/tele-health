/*
  Warnings:

  - You are about to drop the column `issueRefNo` on the `LegalizingNotification` table. All the data in the column will be lost.
  - Added the required column `legalizingRefNo` to the `LegalizingNotification` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "LegalizingNotification" DROP COLUMN "issueRefNo",
ADD COLUMN     "legalizingRefNo" TEXT NOT NULL;
