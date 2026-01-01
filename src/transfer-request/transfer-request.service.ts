import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RejectRequestDto } from './dto/verify-transfer-request.dto';
import { RequestStatus, OwnerFolderStatus, ChangingOwnerFolderType, RequestType, DocumentStatus, CategoryType, TitleDeedPurpose } from '@prisma/client';
import { ObsService } from 'src/obs/obs.service';
import { OwnerFolderService } from 'src/owner-folder/owner-folder.service';
import { CreateTranferRequestDto } from './dto/create-transfer-request.dto';
import { UpdateTranferRequestDto } from './dto/update-transfer-request.dto';
import { RejectDto } from 'src/owner-folder/dto/reject.dto';

@Injectable()
export class TransferService {
  constructor(private prisma: PrismaService,private obs: ObsService,private ownerFolderService:OwnerFolderService) {}

  async createTransferRequest(dto: CreateTranferRequestDto, userId: string, file?: Express.Multer.File) {
    const ownerFolder = await this.prisma.ownerFolder.findUnique({ where: { id: dto.ownerFolderId },include:{
       documentCategory:true
    } });

    if (!ownerFolder) throw new NotFoundException('Owner folder not found!');
    if (ownerFolder.status !== OwnerFolderStatus.APPROVED) throw new BadRequestException('Only approved owner folders can have transfer requests!');

    if (ownerFolder.documentCategory.categoryType == CategoryType.UNLEGALIZED) throw new BadRequestException('Transfering is not allowed for unlegalized ownership!');

    
    const otherRequest= await this.prisma.transferRequest.findFirst(
      {
        where:{
          ownerFolderId:dto.ownerFolderId,
          NOT:{status:RequestStatus.APPROVED_CENTRAL}
        }
      }
    );

    if(otherRequest)
    {
      throw new BadRequestException('There is another transfer request for this owner folder!');
    }

    if(ownerFolder.ownerId == dto.transferTo)
    {
      throw new BadRequestException('You can not transfer to this owner it self!');
    }


   
    const transferTo=await this.prisma.owner.findUnique({
      where:{
        id:dto.transferTo
      }
    });


    if(!transferTo)
    {
      throw new BadRequestException('Invalid owner selected!');
    }



     const notification=await this.prisma.transferNotification.findFirst({
        where:{
          transferRefNo:dto.notificationRefNo
        }
      });

      if(!notification)
      {
        throw new BadRequestException("Invalid transferring nofication refrence number!");
      }


      if(notification.isNotified)
      {
        throw new BadRequestException("This refrence number is already used for other request!");
      }

    const checkNewTitleDeedEXistInOwnerFolder=await this.prisma.ownerFolder.findFirst({
      where:{
        titleDeedNum:notification.newTitleDeedNumber
      }
    });

    if(checkNewTitleDeedEXistInOwnerFolder)
    {
      throw new BadRequestException('This new title deed number is already taken for other ownership!');
    }

    const checkNewTitleDeedEXistInTransfer=await this.prisma.transferRequest.findFirst({
      where:{
        newTitleDeedNum:notification.newTitleDeedNumber
      }
    });

    if(checkNewTitleDeedEXistInTransfer)
    {
      throw new BadRequestException('This new title deed number is already taken for other transfer request!');
    }


    
   
    let key = '';

    if (file) {
      key = `owner-folders/${dto.ownerFolderId}/${Date.now()}-${file.originalname}`;
      await this.obs.uploadObject(file.buffer, key, file.mimetype);
    }

    return await this.prisma.transferRequest.create({
      data: {
        requestedById: userId,
        ownerFolderId: dto.ownerFolderId,
        transferType: dto.transferType,
        transferTo: dto.transferTo,
        newTitleDeedNum: notification.newTitleDeedNumber,
        newTitleDeedFile: notification.newTitleDeedFile,
        description: dto.description,
        attachmentUrl: key || null,   // ✅ FIXED
        purposeId: dto.titleDeedPurposeId,
         notificationRef:dto.notificationRefNo
      },
    });


  }

  async updateTransferRequest(
    id: string,
    dto: UpdateTranferRequestDto,
    userId: string,
    titleDeed?: Express.Multer.File,
    file?: Express.Multer.File,
  ) {
    const request = await this.prisma.transferRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException('Transfer request not found!');
    }

    // Only CREATED can be updated
    if (request.status !== RequestStatus.CREATED) {
      throw new BadRequestException(
        'Only requests in CREATED status can be updated.'
      );
    }



    if(request.requestedById != userId)
    {
      throw new BadRequestException(
        'You can update only request you created by your self!'
      );
    }

    // Validate owner folder
    const ownerFolder = await this.prisma.ownerFolder.findUnique({
      where: { id: request.ownerFolderId },
    });

    if (!ownerFolder) {
      throw new NotFoundException('Owner folder not found!');
    }

    if (ownerFolder.status !== OwnerFolderStatus.APPROVED) {
      throw new BadRequestException(
        'Only approved owner folders can have transfer requests.'
      );
    }

    // Cannot transfer to itself
    if (ownerFolder.ownerId === dto.transferTo) {
      throw new BadRequestException('You cannot transfer to the same owner!');
    }

    // Validate transferTo owner exists
    const transferTo = await this.prisma.owner.findUnique({
      where: { id: dto.transferTo },
    });

    if (!transferTo) {
      throw new BadRequestException('Invalid owner selected!');
    }


    const notification=await this.prisma.transferNotification.findFirst({
        where:{
          transferRefNo:dto.notificationRefNo
        }
      });

      if(!notification)
      {
        throw new BadRequestException("Invalid transferring nofication refrence number!");
      }


      if(notification.isNotified)
      {
        throw new BadRequestException("This refrence number is already used for other request!");
      }

    // Check title deed duplication in owner folders
    const checkNewTitleDeedInOwnerFolder = await this.prisma.ownerFolder.findFirst({
      where: {
        titleDeedNum: notification.newTitleDeedNumber,
        NOT: { id: ownerFolder.id }, // exclude same folder
      },
    });

    if (checkNewTitleDeedInOwnerFolder) {
      throw new BadRequestException(
        'This new title deed number is already used by another ownership!'
      );
    }

    // Check title deed duplication in transfer requests
    const checkNewTitleDeedInTransfer = await this.prisma.transferRequest.findFirst({
      where: {
        newTitleDeedNum: notification.newTitleDeedNumber,
        NOT: { id }, // exclude itself
      },
    });

    if (checkNewTitleDeedInTransfer) {
      throw new BadRequestException(
        'This new title deed number is already taken for another transfer request!'
      );
    }

    // Upload small file attachment (optional)
    let attachmentKey = request.attachmentUrl;

    if (file) {
      attachmentKey = `owner-folders/${request.ownerFolderId}/${Date.now()}-${file.originalname}`;
      await this.obs.uploadObject(file.buffer, attachmentKey, file.mimetype);
     
    }

    


    // Final update action
    return await this.prisma.transferRequest.update({
      where: { id },
      data: {
        transferType: dto.transferType,
        transferTo: dto.transferTo,
        newTitleDeedNum: notification.newTitleDeedNumber,
        newTitleDeedFile: notification.newTitleDeedFile,
        description: dto.description,
        attachmentUrl: attachmentKey,
        purposeId:dto.titleDeedPurposeId,
        notificationRef:dto.notificationRefNo
      },
    });
  }

  async deleteTransferRequest(id:string, userId: string)
  {  
    const request= await this.prisma.transferRequest.findFirst(
      {
        where:{
          id:id
        }
      }
    );

    if(!request)
    {
      throw new BadRequestException('Invalid transfer request to update!');
    }

    if(request.status != RequestStatus.CREATED)
    {
      throw new BadRequestException('This request is already submitted for verification!');
    }


    if(request.requestedById != userId)
    {
      throw new BadRequestException('This request is not created by you!');
    }


    if(request.attachmentUrl)
    {
      await this.obs.deleteObject(request.attachmentUrl);
    }

    if(request.newTitleDeedFile)
    {
      await this.obs.deleteObject(request.newTitleDeedFile);
    }


    return await this.prisma.transferRequest.delete({
      where:{
        id:id
      }
    });



  }

  async submitRequest(requestId: string, userId: string) {
    const request = await this.prisma.transferRequest.findUnique({ where: { id: requestId }, include: { ownerFolder: true } });
    if (!request) throw new NotFoundException('Transfer request not found');
    if (request.requestedById !== userId) throw new ForbiddenException('Only creator can submit request');
    if (request.status !== RequestStatus.CREATED) throw new BadRequestException('Only CREATED request can be submitted');

    // Ensure OwnerFolder has not been disabled
    if (request.ownerFolder.status === OwnerFolderStatus.DISABLED) throw new BadRequestException('Cannot submit request for disabled OwnerFolder');

    return this.prisma.$transaction(async (tx) => {
       

        await tx.actions.create({
          data: { 
            action: 'SUBMITTED',
            modelName:'TransferRequest',
            rowId:request.id,
            createdById:userId
          }
        });

        return tx.transferRequest.update({
          where: { id: requestId },
          data: {
            status: RequestStatus.SUBMITTED,
          },
        });
    });
    
  }

  async verifyBySubcity(requestId: string, userId: string) {
    const request = await this.prisma.transferRequest.findUnique({ where: { id: requestId }});
    if (!request) throw new NotFoundException('Transfer request not found');
    if (request.status !== RequestStatus.SUBMITTED) throw new BadRequestException('Request is not in verification state!');
    if (request.subcityAdminId !== userId) throw new ForbiddenException('You are not assigned to this task!');

    return this.prisma.$transaction(async (tx) => {

      await tx.actions.create({
        data: { 
          action: 'VERIFIED BY SUBCITY',
          modelName:'TransferRequest',
          rowId:request.id,
          createdById:userId
        }
      });

      return await tx.transferRequest.update({
        where: { id: request.id },
        data: { status: 'APPROVED_SUBCITY' },
      });

    });



  }


  async rejectBySubcity(requestId: string,dto: RejectRequestDto, userId: string) {
    const request = await this.prisma.transferRequest.findUnique({ where: { id: requestId }});
    if (!request) throw new NotFoundException('Transfer request not found');
    if (request.status !== RequestStatus.SUBMITTED) throw new BadRequestException('Request is not in verification state!');
    if (request.subcityAdminId !== userId) throw new ForbiddenException('You are not assigned to this task!');

    return this.prisma.$transaction(async (tx) => {

      await tx.actions.create({
        data: { 
          action: 'REJECTED BY SUBCITY',
          modelName:'TransferRequest',
          rowId:request.id,
          createdById:userId,
          comment:dto.comment
        }
      });

      return await tx.transferRequest.update({
        where: { id: request.id },
        data: { status: 'CREATED',reviewComment:dto.comment },
      });

    });



  }

  async approveByCentral(requestId: string, userId: string) {
    const request = await this.prisma.transferRequest.findUnique({ where: { id: requestId }, include: { ownerFolder: {
         include:{
           Document:true,
           rootFolders:true
         }
    } }});
    if (!request) throw new NotFoundException('Invalid transfer request!'+requestId);
    if (request.status !== RequestStatus.APPROVED_SUBCITY) throw new BadRequestException('Request is not in approval state for central admin');
    if (request.centralAdminId !== userId) throw new ForbiddenException('You are not assigned to this approval task!');

    const oldOwnerFolder= await this.prisma.ownerFolder.findUnique({
      where:{
        id:request.ownerFolderId
      }
    })

    if(!oldOwnerFolder)
    {
      throw new NotFoundException('Old owner folder is not found!')
    }
    
   
    return this.prisma.$transaction(async (tx) => {



      await tx.actions.create({
        data: {
          action: 'APPROVED BY CENTRAL',
          modelName: 'TransferRequest',
          rowId: request.id,
          createdById: userId,
        },
      });

      await tx.ownerFolder.update({
        where: { id: request.ownerFolderId },
        data: { status: OwnerFolderStatus.DISABLED,serialNum:oldOwnerFolder.serialNum+" Transferred AT "+Date.now() },
      });

      await tx.transferRequest.update({
        where: { id: requestId },
        data: { status: RequestStatus.APPROVED_CENTRAL },
      });

      if(request. notificationRef)
      {
        await this.prisma.transferNotification.updateMany({
          where:{
            transferRefNo:request. notificationRef
          },
          data:{
            isNotified:true
          }
        });
      }


      const newOwnerFolder = await tx.ownerFolder.create({
        data: {
          serialNum: request.ownerFolder.serialNum,
          ownerId: request.transferTo,
          documentCategoryId: request.ownerFolder.documentCategoryId,
          woredaId: request.ownerFolder.woredaId,
          createdById: request.requestedById,
          centralAdminId: request.centralAdminId,
          subcityAdminId: request.subcityAdminId,
          status: OwnerFolderStatus.APPROVED,
          previousOwnerFolderId: request.ownerFolderId,
          titleDeedFile: request.newTitleDeedFile,
          titleDeedNum: request.newTitleDeedNum,
          purposeId:request.purposeId,
          transferType:request.transferType
        },
      });

      // 🔥 Copy entire folder tree (with structure) + documents
      await this.copyFolderTree(
        tx,
        request.ownerFolderId,  // old
        newOwnerFolder.id       // new
      );

      return newOwnerFolder;
    });
  }


   async rejectBycentral(requestId: string,dto: RejectRequestDto, userId: string) {
    const request = await this.prisma.transferRequest.findUnique({ where: { id: requestId }});
    if (!request) throw new NotFoundException('Transfer request not found');
    if (request.status !== RequestStatus.APPROVED_SUBCITY) throw new BadRequestException('Request is not in approval state!');
    if (request.centralAdminId !== userId) throw new ForbiddenException('You are not assigned to this task!');

    return this.prisma.$transaction(async (tx) => {

      await tx.actions.create({
        data: { 
          action: 'REJECTED BY CENTRAL',
          modelName:'TransferRequest',
          rowId:request.id,
          createdById:userId,
          comment:dto.comment
        }
      });

      return await tx.transferRequest.update({
        where: { id: request.id },
        data: { status: 'SUBMITTED',approveComment:dto.comment },

      });

    });



  }



  async getOneTransferRequest(id: string) {
    const item = await this.prisma.transferRequest.findUnique({
      where: { id },
      include: {
        ownerFolder: { 
          include: { 
            woreda: { include: { subcity: true } },
            owner: true 
          } 
        },
        document: true,
      },
    });

    if (!item) {
      throw new NotFoundException('Transfer request not found');
    }

    const actions=await this.prisma.actions.findMany({
      where: {
        modelName: "TransferRequest",
        rowId: id
      },
      include:{
        createdBy:true
      }
    });
    

    return {
      transferRequestId: item.id,
      notificationRef: item.notificationRef,
      ownerFolderId: item.ownerFolderId,
      ownerName: item.ownerFolder.owner?.name ?? null,
      titleDeedNum: item.ownerFolder.titleDeedNum,
      transferTo: item.transferTo,
      transferType: item.transferType,
      newTitleDeedNum: item.newTitleDeedNum,
      attachmentUrl: item.attachmentUrl?await this.obs.getObjectUrl(item.attachmentUrl):null,
      newTitleDeedFile: item.newTitleDeedFile? await this.obs.getObjectUrl(item.newTitleDeedFile):null,
      status: item.status,
      subcityAdminId: item.subcityAdminId,
      centralAdminId: item.centralAdminId,
      subcityId: item.ownerFolder.woreda.subcityId,
      subcityName: item.ownerFolder.woreda.subcity?.name ?? null,
      woredaId: item.ownerFolder.woredaId,
      woredaName: item.ownerFolder.woreda?.name ?? null,
      documentId: item.documentId,
      documentName: item.document?.name ?? null,
      reviewComment: item.reviewComment,
      approveComment: item.approveComment,
      description:item.description,
      titleDeedPurposeId:item.purposeId,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      actions
    };
  }



  private async copyFolderTree(
    tx,
    oldOwnerFolderId: string,
    newOwnerFolderId: string,
  ) {
    // Map old folder IDs → new folder IDs
    const folderMap = new Map<string, string>();

    // Fetch all folders of old ownerFolder
    const allFolders = await tx.folder.findMany({
      where: { ownerFolderId: oldOwnerFolderId },
      include: { documents: true },
      orderBy: { createdAt: 'asc' }, // ensure parents come first
    });

    // First: create all folders with new IDs
    for (const folder of allFolders) {
      const newFolder = await tx.folder.create({
        data: {
          name: folder.name,
          ownerFolderId: newOwnerFolderId,
          createdById: folder.createdById,
          status: folder.status,
          parentId: null, // temporarily null, fixed later
        },
      });

      folderMap.set(folder.id, newFolder.id);
    }

    // Second: update parentId references
    for (const folder of allFolders) {
      if (folder.parentId) {
        await tx.folder.update({
          where: { id: folderMap.get(folder.id) },
          data: {
            parentId: folderMap.get(folder.parentId),
          },
        });
      }
    }

    // Third: create documents inside new folders
    for (const folder of allFolders) {
      const newFolderId = folderMap.get(folder.id);

      for (const doc of folder.documents) {
        await tx.document.create({
          data: {
            name: doc.name,
            mimeType: doc.mimeType,
            ownerFolderId: newOwnerFolderId,
            folderId: newFolderId,
            storageKey: doc.storageKey, // 🔥 keep same URL
            status: doc.status,
            createdById: doc.createdById,
          },
        });
      }
    }
  }


  async findVisible(
    user: { id: string; permissions: string[]; subcity_id?: string },
    query?: { page?: number; limit?: number },
  ) {
    const thisUser = await this.prisma.user.findUnique({
      where: { id: user.id },
    });

    if (!thisUser) {
      throw new BadRequestException('Invalid attempt!');
    }

    const page = query?.page ?? 1;
    const limit = query?.limit ?? 20;
    const skip = (page - 1) * limit;

    const canViewAll = false; // adjust if you have view-all permission
    const canVerify = user.permissions?.includes('verify-transfer-request') || false;
    const canApprove = user.permissions?.includes('approve-transfer-request') || false;

    let where: any = {};

    // --------------------------------------
    // RULE: Always filter within subcity if user has subcity_id
    // --------------------------------------
    if (thisUser.subcityId) {
      where.ownerFolder = { woreda: { subcityId: thisUser.subcityId } };
    }

    // --------------------------------------
    // RULE: If user can view all → return all (inside subcity if any)
    // --------------------------------------
    if (canViewAll) {
      return this.fetchResult(where, skip, limit, page);
    }

    // --------------------------------------
    // DEFAULT visibility
    // --------------------------------------
    where.OR = [
      { requestedById: user.id },
      { subcityAdminId: user.id },
      { centralAdminId: user.id },
    ];

    // --------------------------------------
    // Subcity Admin (VERIFY)
    // --------------------------------------
    if (canVerify) {
      where.OR.push({
        AND: [
          { subcityAdminId: null },
          { status: 'SUBMITTED' },
        ],
      });
    }

    // --------------------------------------
    // Central Admin (APPROVE)
    // --------------------------------------
    if (canApprove) {
      where.OR.push({
        AND: [
          { centralAdminId: null },
          { status: 'APPROVED_SUBCITY' },
        ],
      });
    }

    return this.fetchResult(where, skip, limit, page);
  }

  private async fetchResult(
    where: any,
    skip: number,
    limit: number,
    page: number,
  ) {
    const [items, total] = await Promise.all([
      this.prisma.transferRequest.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          ownerFolder: { include: { woreda: { include: { subcity: true } }, owner: true } },
          document: true,
        },
      }),
      this.prisma.transferRequest.count({ where }),
    ]);

    const flatItems = items.map((item) => ({
      transferRequestId: item.id,
      ownerFolderId: item.ownerFolderId,
      ownerName: item.ownerFolder.owner?.name ?? null,
      titleDeedNum: item.ownerFolder.titleDeedNum,
      transferTo: item.transferTo,
      transferType: item.transferType,
      newTitleDeedNum: item.newTitleDeedNum,
      attachmentUrl: item.attachmentUrl,
      status: item.status,
      subcityAdminId: item.subcityAdminId,
      centralAdminId: item.centralAdminId,
      subcityId: item.ownerFolder.woreda.subcityId,
      subcityName: item.ownerFolder.woreda.subcity?.name ?? null,
      woredaId: item.ownerFolder.woredaId,
      woredaName: item.ownerFolder.woreda?.name ?? null,
      documentId: item.documentId,
      documentName: item.document?.name ?? null,
      reviewComment: item.reviewComment,
      approveComment: item.approveComment,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    }));

    return {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      items: flatItems,
    };
  }

  
  async getAllUncompletedTransferRequests(userId: string) {
    const requests = await this.prisma.transferRequest.findMany({
      where: {
        OR: [
          { subcityAdminId: userId, status: 'SUBMITTED' },
          { centralAdminId: userId, status: 'APPROVED_SUBCITY' },
        ],
      },
      include: {
        ownerFolder: {
          include: {
            owner: true,
            woreda: { include: { subcity: true } },
            documentCategory: true,
          },
        },
        document: true,
        transferToOwner:true
        
      },
    });

    return requests.map((r) => ({
      transferRequestId: r.id,
      ownerFolderId: r.ownerFolderId,
      serialNum: r.ownerFolder.serialNum,
      titleDeedNum: r.newTitleDeedNum,
      ownerId: r.ownerFolder.ownerId,
      ownerName: r.ownerFolder.owner?.name ?? null,

      woredaId: r.ownerFolder.woredaId,
      subcityId: r.ownerFolder.woreda?.subcityId ?? null,
      woredaName: r.ownerFolder.woreda?.name ?? null,
      subcityName: r.ownerFolder.woreda?.subcity?.name ?? null,
      newTitleDeedNum: r.newTitleDeedNum,
      transferTo:r.transferTo,

      categoryId: r.ownerFolder.documentCategoryId,
      documentCategoryName: r.ownerFolder.documentCategory?.name ?? null,
      documentCategoryType: r.ownerFolder.documentCategory?.categoryType ?? null,

      status: r.status,
      subcityAdminId: r.subcityAdminId,
      centralAdminId: r.centralAdminId,
      description: r.description,
      attachmentUrl: r.attachmentUrl,
      documentId: r.documentId,
    }));
  }

  async getAllUncompletedTransferRequestsCount(userId: string) {
    const count = await this.prisma.transferRequest.count({
      where: {
        OR: [
          { subcityAdminId: userId, status: 'SUBMITTED' },
          { centralAdminId: userId, status: 'APPROVED_SUBCITY' },
        ],
      },
    });

    return {count:count};
  }

  async getNextTransferVerificationApprovalTask(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
      },
    });

    if (!user) throw new BadRequestException('You are invalid user!');
    if (!user.role) throw new BadRequestException('You do not have any role!');

    const permissionNames = user.role.permissions.map((p) => p.permission.name);

    // Check if user already has assigned task
    const assignedConditions: any[] = [];

    if (permissionNames.includes('verify-transfer-request')) {
      assignedConditions.push({ subcityAdminId: userId, status: 'SUBMITTED' });
    }

    if (permissionNames.includes('approve-transfer-request')) {
      assignedConditions.push({ centralAdminId: userId, status: 'APPROVED_SUBCITY' });
    }

    if (assignedConditions.length > 0) {
      const existingAssigned = await this.prisma.transferRequest.findFirst({
        where: { OR: assignedConditions },
      });
      if (existingAssigned) throw new BadRequestException('First complete your task');
    }

    const conditions: any[] = [];

    // Verify permission
    if (permissionNames.includes('verify-transfer-request') && user.subcityId) {
      conditions.push({
        status: 'SUBMITTED',
        subcityAdminId: null,
        ownerFolder: { is: { woreda: { is: { subcityId: user.subcityId } } } },
      });
    }

    // Approve permission
    if (permissionNames.includes('approve-transfer-request')) {
      conditions.push({
        status: 'APPROVED_SUBCITY',
        centralAdminId: null,
      });
    }

    if (conditions.length === 0) throw new BadRequestException("You don't have permission");

    const task = await this.prisma.transferRequest.findFirst({
      where: { OR: conditions },
      orderBy: { createdAt: 'asc' },
      include: {
        ownerFolder: {
          include: {
            owner: true,
            woreda: { include: { subcity: true } },
            documentCategory: true,
          },
        },
        document: true,
      },
    });

    if (!task) throw new BadRequestException('There is no new available task');

    // Assign the task to the user
    const updated = await this.prisma.transferRequest.update({
      where: { id: task.id },
      data: task.status === 'SUBMITTED'
        ? { subcityAdminId: userId }
        : { centralAdminId: userId },
      include: {
        ownerFolder: {
          include: {
            owner: true,
            woreda: { include: { subcity: true } },
            documentCategory: true,
          },
        },
        document: true,
      },
    });

    return {
      transferRequestId: updated.id,
      ownerFolderId: updated.ownerFolderId,
      serialNum: updated.ownerFolder.serialNum,
      titleDeedNum: updated.newTitleDeedNum,
      ownerId: updated.ownerFolder.ownerId,
      ownerName: updated.ownerFolder.owner?.name ?? null,

      woredaId: updated.ownerFolder.woredaId,
      subcityId: updated.ownerFolder.woreda.subcityId,
      woredaName: updated.ownerFolder.woreda?.name ?? null,
      subcityName: updated.ownerFolder.woreda?.subcity?.name ?? null,

      categoryId: updated.ownerFolder.documentCategoryId,
      documentCategoryName: updated.ownerFolder.documentCategory?.name ?? null,
      documentCategoryType: updated.ownerFolder.documentCategory?.categoryType ?? null,
      newTitleDeed:updated.newTitleDeedNum,
      status: updated.status,
      subcityAdminId: updated.subcityAdminId,
      centralAdminId: updated.centralAdminId,
      description: updated.description,
      attachmentUrl: updated.attachmentUrl,
      documentId: updated.documentId,
    };
  }

  async getNextTransferVerificationApprovalTaskCount(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
      },
    });

    if (!user || !user.role) return 0;

    const permissionNames = user.role.permissions.map((p) => p.permission.name);
    const conditions: any[] = [];

    if (permissionNames.includes('verify-transfer-request') && user.subcityId) {
      conditions.push({
        status: 'SUBMITTED',
        subcityAdminId: null,
        ownerFolder: { is: { woreda: { is: { subcityId: user.subcityId } } } },
      });
    }

    if (permissionNames.includes('approve-transfer-request')) {
      conditions.push({
        status: 'APPROVED_SUBCITY',
        centralAdminId: null,
      });
    }

    if (conditions.length === 0) return 0;

    return {count:await this.prisma.transferRequest.count({ where: { OR: conditions } })};
  }


  
  async findTransferNotification(
      user: { id: string; permissions: string[]; subcity_id?: string },
      query?: { page?: number; limit?: number },
    ) {
      const thisUser = await this.prisma.user.findUnique({
        where: { id: user.id },
      });

      if (!thisUser) {
        throw new BadRequestException('Invalid attempt!');
      }

      const page = query?.page ?? 1;
      const limit = query?.limit ?? 20;
      const skip = (page - 1) * limit;


      const items= await this.prisma.transferNotification.findMany({
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          
      });

      const total = await this.prisma.transferNotification.count();

      return {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        items,
      };

  }



  async getTransferringRequestByRefNo(refNo:string)
    {
        const notification=await this.prisma.transferNotification.findFirst({
          where:{
            transferRefNo:refNo
          }
        });
  
        if(!notification)
        {
          throw new BadRequestException("Invalid transferring nofication refrence number!");
        }

        return notification;
    }
  
    async getTransferringRequestTitleDeedUrl(refNo:string)
    {
        const notification=await this.prisma.transferNotification.findFirst({
          where:{
            transferRefNo:refNo
          }
        });
  
        if(!notification)
        {
          throw new BadRequestException("Invalid transfer nofication refrence number!");
        }
  
        
  
        return {url:await this.obs.getObjectUrl(notification.newTitleDeedFile)};
    }
  



}
