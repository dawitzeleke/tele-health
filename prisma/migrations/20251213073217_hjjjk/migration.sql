/*
  Warnings:

  - Added the required column `issueRaisedBy` to the `RaisedIssue` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "RaisedIssue" ADD COLUMN     "issueRaisedBy" TEXT NOT NULL;
