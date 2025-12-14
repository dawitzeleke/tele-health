-- CreateTable
CREATE TABLE "TransferNotification" (
    "id" TEXT NOT NULL,
    "transferredFrom" TEXT NOT NULL,
    "subcityName" TEXT NOT NULL,
    "woredaName" TEXT NOT NULL,
    "oldTitleDeedNum" TEXT NOT NULL,
    "refNo" TEXT,
    "newTitleDeedNumber" TEXT NOT NULL,
    "newTitleDeedFile" TEXT NOT NULL,
    "transferredTo" TEXT NOT NULL,
    "transferredToID" TEXT NOT NULL,
    "transferredToIDType" TEXT NOT NULL,
    "transferredToPhone" TEXT,
    "transferredToEmail" TEXT,
    "transferredToAddress" TEXT,
    "transferredToPhoto" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isNotified" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "TransferNotification_pkey" PRIMARY KEY ("id")
);
