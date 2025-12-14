-- CreateTable
CREATE TABLE "RaisedIssue" (
    "id" TEXT NOT NULL,
    "customerName" TEXT NOT NULL,
    "subcityName" TEXT NOT NULL,
    "woredaName" TEXT NOT NULL,
    "titleDeedNum" TEXT,
    "issueDetail" TEXT NOT NULL,
    "refNo" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isNotified" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "RaisedIssue_pkey" PRIMARY KEY ("id")
);
