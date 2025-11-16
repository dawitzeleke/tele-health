-- CreateEnum
CREATE TYPE "RequestStatus" AS ENUM ('CREATED', 'SUBMITTED', 'APPROVED_SUBCITY', 'APPROVED_CENTRAL', 'REJECTED', 'EXECUTED');

-- CreateEnum
CREATE TYPE "DocumentStatus" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED', 'DELETED');

-- CreateEnum
CREATE TYPE "CategoryType" AS ENUM ('LEGALIZED', 'UNLEGALIZED');

-- CreateEnum
CREATE TYPE "OwnerType" AS ENUM ('INDIVIDUAL', 'ORGANIZATION');

-- CreateEnum
CREATE TYPE "RequestType" AS ENUM ('ADD', 'UPDATE', 'DELETE');

-- CreateEnum
CREATE TYPE "OwnerFolderStatus" AS ENUM ('DRAFT', 'ACTIVE', 'DEACTIVE');

-- CreateEnum
CREATE TYPE "TransferType" AS ENUM ('SALE', 'INHERIT', 'GIFT');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "roleId" TEXT,
    "subcityId" TEXT,
    "woredaId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Role" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Permission" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoleHasPermission" (
    "id" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "permissionId" TEXT NOT NULL,

    CONSTRAINT "RoleHasPermission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subcity" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdById" TEXT NOT NULL,
    "updateById" TEXT,

    CONSTRAINT "Subcity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Woreda" (
    "id" TEXT NOT NULL,
    "subcityId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdById" TEXT NOT NULL,
    "updateById" TEXT,

    CONSTRAINT "Woreda_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocumentCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "categoryType" "CategoryType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdById" TEXT NOT NULL,
    "updateById" TEXT,

    CONSTRAINT "DocumentCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Owner" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "faydaId" TEXT,
    "ownerType" "OwnerType" NOT NULL DEFAULT 'INDIVIDUAL',
    "phone" TEXT,
    "email" TEXT,
    "address" TEXT,
    "registrationNumber" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdById" TEXT NOT NULL,
    "updateById" TEXT,

    CONSTRAINT "Owner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OwnerFolder" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "documentCategoryId" TEXT NOT NULL,
    "woredaId" TEXT NOT NULL,
    "previousFolderId" TEXT,
    "createdById" TEXT NOT NULL,
    "status" "OwnerFolderStatus" NOT NULL DEFAULT 'DRAFT',
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "deletedAt" TIMESTAMP(3),
    "deletedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OwnerFolder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Folder" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "ownerFolderId" TEXT NOT NULL,
    "parentId" TEXT,
    "previousVersionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdById" TEXT NOT NULL,

    CONSTRAINT "Folder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Document" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "ownerFolderId" TEXT NOT NULL,
    "folderId" TEXT,
    "status" "DocumentStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdById" TEXT NOT NULL,

    CONSTRAINT "Document_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocumentVersion" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "mimeType" TEXT,
    "fileSize" INTEGER,
    "version" INTEGER NOT NULL,
    "sourceVersionId" TEXT,
    "createdById" TEXT NOT NULL,
    "status" "DocumentStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DocumentVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OwnershipChange" (
    "id" TEXT NOT NULL,
    "previousOwnerId" TEXT NOT NULL,
    "newOwnerId" TEXT NOT NULL,
    "performedById" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdById" TEXT NOT NULL,

    CONSTRAINT "OwnershipChange_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChangeRequest" (
    "id" TEXT NOT NULL,
    "requestedById" TEXT NOT NULL,
    "ownerFolderId" TEXT NOT NULL,
    "transferTo" TEXT,
    "tranferType" "TransferType",
    "subcityAdminId" TEXT,
    "centralAdminId" TEXT,
    "description" TEXT,
    "status" "RequestStatus" NOT NULL DEFAULT 'CREATED',
    "attachmentUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "documentId" TEXT,
    "reviewComment" TEXT,
    "approveComment" TEXT,

    CONSTRAINT "ChangeRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RequestDetail" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "requestType" "RequestType" NOT NULL,
    "targetDocumentId" TEXT NOT NULL,
    "changeToDocumentId" TEXT,
    "reviewComment" TEXT,
    "approveComment" TEXT,
    "status" "RequestStatus" NOT NULL DEFAULT 'CREATED',

    CONSTRAINT "RequestDetail_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Audit" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "details" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Audit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_OwnershipChangeToUser" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_OwnershipChangeToUser_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE INDEX "User_roleId_idx" ON "User"("roleId");

-- CreateIndex
CREATE INDEX "User_subcityId_idx" ON "User"("subcityId");

-- CreateIndex
CREATE INDEX "User_woredaId_idx" ON "User"("woredaId");

-- CreateIndex
CREATE INDEX "User_isDeleted_idx" ON "User"("isDeleted");

-- CreateIndex
CREATE INDEX "User_createdAt_idx" ON "User"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Role_name_key" ON "Role"("name");

-- CreateIndex
CREATE INDEX "Role_createdAt_idx" ON "Role"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Permission_name_key" ON "Permission"("name");

-- CreateIndex
CREATE INDEX "Permission_createdAt_idx" ON "Permission"("createdAt");

-- CreateIndex
CREATE INDEX "RoleHasPermission_roleId_idx" ON "RoleHasPermission"("roleId");

-- CreateIndex
CREATE INDEX "RoleHasPermission_permissionId_idx" ON "RoleHasPermission"("permissionId");

-- CreateIndex
CREATE UNIQUE INDEX "RoleHasPermission_roleId_permissionId_key" ON "RoleHasPermission"("roleId", "permissionId");

-- CreateIndex
CREATE INDEX "Subcity_createdById_idx" ON "Subcity"("createdById");

-- CreateIndex
CREATE INDEX "Subcity_updateById_idx" ON "Subcity"("updateById");

-- CreateIndex
CREATE INDEX "Subcity_createdAt_idx" ON "Subcity"("createdAt");

-- CreateIndex
CREATE INDEX "Woreda_subcityId_idx" ON "Woreda"("subcityId");

-- CreateIndex
CREATE INDEX "Woreda_createdById_idx" ON "Woreda"("createdById");

-- CreateIndex
CREATE INDEX "Woreda_updateById_idx" ON "Woreda"("updateById");

-- CreateIndex
CREATE INDEX "Woreda_createdAt_idx" ON "Woreda"("createdAt");

-- CreateIndex
CREATE INDEX "DocumentCategory_categoryType_idx" ON "DocumentCategory"("categoryType");

-- CreateIndex
CREATE INDEX "DocumentCategory_createdById_idx" ON "DocumentCategory"("createdById");

-- CreateIndex
CREATE INDEX "DocumentCategory_updateById_idx" ON "DocumentCategory"("updateById");

-- CreateIndex
CREATE INDEX "DocumentCategory_createdAt_idx" ON "DocumentCategory"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Owner_faydaId_key" ON "Owner"("faydaId");

-- CreateIndex
CREATE INDEX "Owner_ownerType_idx" ON "Owner"("ownerType");

-- CreateIndex
CREATE INDEX "Owner_createdById_idx" ON "Owner"("createdById");

-- CreateIndex
CREATE INDEX "Owner_updateById_idx" ON "Owner"("updateById");

-- CreateIndex
CREATE INDEX "Owner_createdAt_idx" ON "Owner"("createdAt");

-- CreateIndex
CREATE INDEX "OwnerFolder_ownerId_idx" ON "OwnerFolder"("ownerId");

-- CreateIndex
CREATE INDEX "OwnerFolder_documentCategoryId_idx" ON "OwnerFolder"("documentCategoryId");

-- CreateIndex
CREATE INDEX "OwnerFolder_woredaId_idx" ON "OwnerFolder"("woredaId");

-- CreateIndex
CREATE INDEX "OwnerFolder_previousFolderId_idx" ON "OwnerFolder"("previousFolderId");

-- CreateIndex
CREATE INDEX "OwnerFolder_status_idx" ON "OwnerFolder"("status");

-- CreateIndex
CREATE INDEX "OwnerFolder_isDeleted_idx" ON "OwnerFolder"("isDeleted");

-- CreateIndex
CREATE INDEX "OwnerFolder_createdById_idx" ON "OwnerFolder"("createdById");

-- CreateIndex
CREATE INDEX "OwnerFolder_deletedBy_idx" ON "OwnerFolder"("deletedBy");

-- CreateIndex
CREATE INDEX "OwnerFolder_createdAt_idx" ON "OwnerFolder"("createdAt");

-- CreateIndex
CREATE INDEX "Folder_ownerFolderId_idx" ON "Folder"("ownerFolderId");

-- CreateIndex
CREATE INDEX "Folder_parentId_idx" ON "Folder"("parentId");

-- CreateIndex
CREATE INDEX "Folder_previousVersionId_idx" ON "Folder"("previousVersionId");

-- CreateIndex
CREATE INDEX "Folder_createdById_idx" ON "Folder"("createdById");

-- CreateIndex
CREATE INDEX "Folder_createdAt_idx" ON "Folder"("createdAt");

-- CreateIndex
CREATE INDEX "Document_ownerFolderId_idx" ON "Document"("ownerFolderId");

-- CreateIndex
CREATE INDEX "Document_folderId_idx" ON "Document"("folderId");

-- CreateIndex
CREATE INDEX "Document_status_idx" ON "Document"("status");

-- CreateIndex
CREATE INDEX "Document_createdById_idx" ON "Document"("createdById");

-- CreateIndex
CREATE INDEX "Document_createdAt_idx" ON "Document"("createdAt");

-- CreateIndex
CREATE INDEX "DocumentVersion_documentId_idx" ON "DocumentVersion"("documentId");

-- CreateIndex
CREATE INDEX "DocumentVersion_sourceVersionId_idx" ON "DocumentVersion"("sourceVersionId");

-- CreateIndex
CREATE INDEX "DocumentVersion_status_idx" ON "DocumentVersion"("status");

-- CreateIndex
CREATE INDEX "DocumentVersion_createdById_idx" ON "DocumentVersion"("createdById");

-- CreateIndex
CREATE INDEX "DocumentVersion_createdAt_idx" ON "DocumentVersion"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "DocumentVersion_documentId_version_key" ON "DocumentVersion"("documentId", "version");

-- CreateIndex
CREATE INDEX "OwnershipChange_previousOwnerId_idx" ON "OwnershipChange"("previousOwnerId");

-- CreateIndex
CREATE INDEX "OwnershipChange_newOwnerId_idx" ON "OwnershipChange"("newOwnerId");

-- CreateIndex
CREATE INDEX "OwnershipChange_performedById_idx" ON "OwnershipChange"("performedById");

-- CreateIndex
CREATE INDEX "OwnershipChange_createdById_idx" ON "OwnershipChange"("createdById");

-- CreateIndex
CREATE INDEX "OwnershipChange_createdAt_idx" ON "OwnershipChange"("createdAt");

-- CreateIndex
CREATE INDEX "ChangeRequest_requestedById_idx" ON "ChangeRequest"("requestedById");

-- CreateIndex
CREATE INDEX "ChangeRequest_ownerFolderId_idx" ON "ChangeRequest"("ownerFolderId");

-- CreateIndex
CREATE INDEX "ChangeRequest_subcityAdminId_idx" ON "ChangeRequest"("subcityAdminId");

-- CreateIndex
CREATE INDEX "ChangeRequest_centralAdminId_idx" ON "ChangeRequest"("centralAdminId");

-- CreateIndex
CREATE INDEX "ChangeRequest_documentId_idx" ON "ChangeRequest"("documentId");

-- CreateIndex
CREATE INDEX "ChangeRequest_status_idx" ON "ChangeRequest"("status");

-- CreateIndex
CREATE INDEX "ChangeRequest_tranferType_idx" ON "ChangeRequest"("tranferType");

-- CreateIndex
CREATE INDEX "ChangeRequest_createdAt_idx" ON "ChangeRequest"("createdAt");

-- CreateIndex
CREATE INDEX "RequestDetail_requestId_idx" ON "RequestDetail"("requestId");

-- CreateIndex
CREATE INDEX "RequestDetail_targetDocumentId_idx" ON "RequestDetail"("targetDocumentId");

-- CreateIndex
CREATE INDEX "RequestDetail_changeToDocumentId_idx" ON "RequestDetail"("changeToDocumentId");

-- CreateIndex
CREATE INDEX "RequestDetail_status_idx" ON "RequestDetail"("status");

-- CreateIndex
CREATE INDEX "Audit_userId_idx" ON "Audit"("userId");

-- CreateIndex
CREATE INDEX "Audit_entityType_idx" ON "Audit"("entityType");

-- CreateIndex
CREATE INDEX "Audit_entityId_idx" ON "Audit"("entityId");

-- CreateIndex
CREATE INDEX "Audit_action_idx" ON "Audit"("action");

-- CreateIndex
CREATE INDEX "Audit_createdAt_idx" ON "Audit"("createdAt");

-- CreateIndex
CREATE INDEX "_OwnershipChangeToUser_B_index" ON "_OwnershipChangeToUser"("B");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoleHasPermission" ADD CONSTRAINT "RoleHasPermission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoleHasPermission" ADD CONSTRAINT "RoleHasPermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "Permission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subcity" ADD CONSTRAINT "Subcity_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subcity" ADD CONSTRAINT "Subcity_updateById_fkey" FOREIGN KEY ("updateById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Woreda" ADD CONSTRAINT "Woreda_subcityId_fkey" FOREIGN KEY ("subcityId") REFERENCES "Subcity"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Woreda" ADD CONSTRAINT "Woreda_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Woreda" ADD CONSTRAINT "Woreda_updateById_fkey" FOREIGN KEY ("updateById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentCategory" ADD CONSTRAINT "DocumentCategory_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentCategory" ADD CONSTRAINT "DocumentCategory_updateById_fkey" FOREIGN KEY ("updateById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Owner" ADD CONSTRAINT "Owner_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Owner" ADD CONSTRAINT "Owner_updateById_fkey" FOREIGN KEY ("updateById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OwnerFolder" ADD CONSTRAINT "OwnerFolder_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "Owner"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OwnerFolder" ADD CONSTRAINT "OwnerFolder_documentCategoryId_fkey" FOREIGN KEY ("documentCategoryId") REFERENCES "DocumentCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OwnerFolder" ADD CONSTRAINT "OwnerFolder_woredaId_fkey" FOREIGN KEY ("woredaId") REFERENCES "Woreda"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OwnerFolder" ADD CONSTRAINT "OwnerFolder_previousFolderId_fkey" FOREIGN KEY ("previousFolderId") REFERENCES "OwnerFolder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OwnerFolder" ADD CONSTRAINT "OwnerFolder_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Folder" ADD CONSTRAINT "Folder_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Folder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Folder" ADD CONSTRAINT "Folder_previousVersionId_fkey" FOREIGN KEY ("previousVersionId") REFERENCES "Folder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Folder" ADD CONSTRAINT "Folder_ownerFolderId_fkey" FOREIGN KEY ("ownerFolderId") REFERENCES "OwnerFolder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Folder" ADD CONSTRAINT "Folder_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_ownerFolderId_fkey" FOREIGN KEY ("ownerFolderId") REFERENCES "OwnerFolder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_folderId_fkey" FOREIGN KEY ("folderId") REFERENCES "Folder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentVersion" ADD CONSTRAINT "DocumentVersion_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentVersion" ADD CONSTRAINT "DocumentVersion_sourceVersionId_fkey" FOREIGN KEY ("sourceVersionId") REFERENCES "DocumentVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentVersion" ADD CONSTRAINT "DocumentVersion_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OwnershipChange" ADD CONSTRAINT "OwnershipChange_previousOwnerId_fkey" FOREIGN KEY ("previousOwnerId") REFERENCES "Owner"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OwnershipChange" ADD CONSTRAINT "OwnershipChange_newOwnerId_fkey" FOREIGN KEY ("newOwnerId") REFERENCES "Owner"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OwnershipChange" ADD CONSTRAINT "OwnershipChange_performedById_fkey" FOREIGN KEY ("performedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OwnershipChange" ADD CONSTRAINT "OwnershipChange_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChangeRequest" ADD CONSTRAINT "ChangeRequest_ownerFolderId_fkey" FOREIGN KEY ("ownerFolderId") REFERENCES "OwnerFolder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChangeRequest" ADD CONSTRAINT "ChangeRequest_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RequestDetail" ADD CONSTRAINT "RequestDetail_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "ChangeRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RequestDetail" ADD CONSTRAINT "RequestDetail_targetDocumentId_fkey" FOREIGN KEY ("targetDocumentId") REFERENCES "Document"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RequestDetail" ADD CONSTRAINT "RequestDetail_changeToDocumentId_fkey" FOREIGN KEY ("changeToDocumentId") REFERENCES "Document"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Audit" ADD CONSTRAINT "Audit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_OwnershipChangeToUser" ADD CONSTRAINT "_OwnershipChangeToUser_A_fkey" FOREIGN KEY ("A") REFERENCES "OwnershipChange"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_OwnershipChangeToUser" ADD CONSTRAINT "_OwnershipChangeToUser_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
