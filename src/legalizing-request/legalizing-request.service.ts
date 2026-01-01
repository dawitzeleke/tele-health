import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RejectRequestDto } from './dto/verify-legalizing-request.dto';
import { RequestStatus, OwnerFolderStatus, ChangingOwnerFolderType, RequestType, DocumentStatus, CategoryType, DocumentCategory, TitleDeedPurpose } from '@prisma/client';
import { ObsService } from 'src/obs/obs.service';
import { OwnerFolderService } from 'src/owner-folder/owner-folder.service';
import { CreateLegalizingRequestDto } from './dto/create-legalizing-request.dto';
import { UpdateLegalizingRequestDto } from './dto/update-legalizing-request.dto';

@Injectable()
export class LegalizingService {
  constructor(private prisma: PrismaService,private obs: ObsService,private ownerFolderService:OwnerFolderService) {}

  async createLegalizingRequest(dto: CreateLegalizingRequestDto, userId: string) {
    const ownerFolder = await this.prisma.ownerFolder.findUnique({ where: { id: dto.ownerFolderId },include:{
       documentCategory:true
    } });

    if (!ownerFolder) throw new NotFoundException('Owner folder not found!');
    if (ownerFolder.status !== OwnerFolderStatus.APPROVED) throw new BadRequestException('Only approved owner folders can have legalizing requests!');

    if (ownerFolder.documentCategory.categoryType == CategoryType.LEGALIZED) throw new BadRequestException('Legalizing is not allowed for legalized ownership!');

    
    const otherRequest= await this.prisma.legalizingRequest.findFirst(
      {
        where:{
          ownerFolderId:dto.ownerFolderId
        }
      }
    );

    if(otherRequest)
    {
      throw new BadRequestException('There is another legalizing request for this owner folder!');
    }


      const notification=await this.prisma.legalizingNotification.findFirst({
        where:{
          legalizingRefNo:dto.notificationRefNo
        }
      });

      if(!notification)
      {
        throw new BadRequestException("Invalid legalizing nofication refrence number!");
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

    const checkNewTitleDeedEXistInLegalizing=await this.prisma.legalizingRequest.findFirst({
      where:{
        titleDeedNum:notification.newTitleDeedNumber
      }
    });

    if(checkNewTitleDeedEXistInLegalizing)
    {
      throw new BadRequestException('This new title deed number is already taken for other legalizing request!');
    }

    const documentCateGory=await this.prisma.documentCategory.findFirst({
      where:{
        id:dto.documentCategoryId
      }});
   
    if(!documentCateGory)
    {
      throw new BadRequestException("Invalid document category!");
    }

    if(documentCateGory.categoryType != "LEGALIZED")
    {
      throw new BadRequestException("Invalid document category. Only legalized category allowed!");
    }



    return await this.prisma.legalizingRequest.create({
      data: {
        requestedById: userId,
        ownerFolderId: dto.ownerFolderId,
        titleDeedFile: notification.newTitleDeedFile,
        titleDeedNum: notification.newTitleDeedNumber,
        serialNum:notification.serialNumber?notification.serialNumber:notification.newTitleDeedNumber,
        notificationRef:dto.notificationRefNo,
        name:ownerFolder.name?ownerFolder.name:"",
        documentCategoryId:dto.documentCategoryId,
        prevDocumentCategoryId:ownerFolder.documentCategoryId,
        firstPointX:notification.firstPointX,
        firstPointY:notification.firstPointY,
        description: dto.description,
        purposeId: dto.titleDeedPurposeId,
      },
    });


  }

  async updateLegalizingRequest(
    id: string,
    dto: UpdateLegalizingRequestDto,
    userId: string,
  ) {
    const request = await this.prisma.legalizingRequest.findUnique({
      where: { id },
      include:{
        ownerFolder:true
      }
    });

    if (!request) {
      throw new NotFoundException('Legalizing request not found!');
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


    const notification=await this.prisma.legalizingNotification.findFirst({
      where:{
        legalizingRefNo:dto.notificationRefNo
      }
    });

    if(!notification)
    {
      throw new BadRequestException("Invalid legalizing nofication refrence number!");
    }


    if(notification.isNotified)
    {
      throw new BadRequestException("This refrence number is already used for other request!");
    }


   

    // Check title deed duplication in owner folders
    const checkNewTitleDeedInOwnerFolder = await this.prisma.ownerFolder.findFirst({
      where: {
        titleDeedNum: notification.newTitleDeedNumber,
      },
    });

    if (checkNewTitleDeedInOwnerFolder) {
      throw new BadRequestException(
        'This new title deed number is already used by another ownership!'
      );
    }

    // Check title deed duplication in legalizing requests
    const checkNewTitleDeedInLegalizing = await this.prisma.legalizingRequest.findFirst({
      where: {
        titleDeedNum: notification.newTitleDeedNumber,
        NOT: { id }, // exclude itself
      },
    });

    if (checkNewTitleDeedInLegalizing) {
      throw new BadRequestException(
        'This new title deed number is already taken for another legalizing request!'
      );
    }

    

    const documentCateGory=await this.prisma.documentCategory.findFirst({
      where:{
        id:dto.documentCategoryId
      }});
   
    if(!documentCateGory)
    {
      throw new BadRequestException("Invalid document category!");
    }

    if(documentCateGory.categoryType != "LEGALIZED")
    {
      throw new BadRequestException("Invalid document category. Only legalized category allowed!");
    }


    
    return await this.prisma.legalizingRequest.update({
      where: { id },
      data: {
        titleDeedFile: notification.newTitleDeedFile,
        titleDeedNum: notification.newTitleDeedNumber,
        serialNum:notification.serialNumber?notification.serialNumber:notification.newTitleDeedNumber,
        notificationRef:dto.notificationRefNo,
        documentCategoryId:dto.documentCategoryId,
        firstPointX:notification.firstPointX,
        firstPointY:notification.firstPointY,
        description: dto.description,
        purposeId: dto.titleDeedPurposeId,
      },
    });
  }

  async deleteLegalizingRequest(id:string, userId: string)
  {  
    const request= await this.prisma.legalizingRequest.findFirst(
      {
        where:{
          id:id
        }
      }
    );

    if(!request)
    {
      throw new BadRequestException('Invalid legalizing request to update!');
    }

    if(request.status != RequestStatus.CREATED)
    {
      throw new BadRequestException('This request is already submitted for verification!');
    }


    if(request.requestedById != userId)
    {
      throw new BadRequestException('This request is not created by you!');
    }



    return await this.prisma.legalizingRequest.delete({
      where:{
        id:id
      }
    });



  }

  async submitRequest(requestId: string, userId: string) {
    const request = await this.prisma.legalizingRequest.findUnique({ where: { id: requestId }, include: { ownerFolder: true } });
    if (!request) throw new NotFoundException('Legalizing request not found');
    if (request.requestedById !== userId) throw new ForbiddenException('Only creator can submit request');
    if (request.status !== RequestStatus.CREATED) throw new BadRequestException('Only CREATED request can be submitted');

    // Ensure OwnerFolder has not been disabled
    if (request.ownerFolder.status === OwnerFolderStatus.DISABLED) throw new BadRequestException('Cannot submit request for disabled OwnerFolder');

    return this.prisma.$transaction(async (tx) => {
       

    return tx.legalizingRequest.update({
        where: { id: requestId },
        data: {
          status: RequestStatus.SUBMITTED,
        },
      });
    });
    
  }

  async verifyBySubcity(requestId: string, userId: string) {
    const request = await this.prisma.legalizingRequest.findUnique({ where: { id: requestId }});
    if (!request) throw new NotFoundException('Legalizing request not found');
    if (request.status !== RequestStatus.SUBMITTED) throw new BadRequestException('Request is not in verification state!');
    if (request.subcityAdminId !== userId) throw new ForbiddenException('You are not assigned to this task!');

    return this.prisma.$transaction(async (tx) => {

      await tx.actions.create({
        data: { 
          action: 'VERIFIED BY SUBCITY',
          modelName:'LegalizingRequest',
          rowId:request.id,
          createdById:userId
        }
      });

      return await tx.legalizingRequest.update({
        where: { id: request.id },
        data: { status: 'APPROVED_SUBCITY' },
      });

    });



  }


  async rejectBySubcity(requestId: string,dto: RejectRequestDto, userId: string) {
    const request = await this.prisma.legalizingRequest.findUnique({ where: { id: requestId }});
    if (!request) throw new NotFoundException('Legalizing request not found');
    if (request.status !== RequestStatus.SUBMITTED) throw new BadRequestException('Request is not in verification state!');
    if (request.subcityAdminId !== userId) throw new ForbiddenException('You are not assigned to this task!');

    return this.prisma.$transaction(async (tx) => {

      await tx.actions.create({
        data: { 
          action: 'REJECTED BY SUBCITY',
          modelName:'LegalizingRequest',
          rowId:request.id,
          createdById:userId,
          comment:dto.comment
        }
      });

      return await tx.legalizingRequest.update({
        where: { id: request.id },
        data: { status: 'CREATED',reviewComment:dto.comment },
      });

    });



  }

  async approveByCentral(requestId: string, userId: string) {
    const request = await this.prisma.legalizingRequest.findUnique({ where: { id: requestId }, include: { ownerFolder: {
         include:{
           Document:true,
           rootFolders:true
         }
    } }});
    if (!request) throw new NotFoundException('Invalid legalizing request!'+requestId);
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

      if(request. notificationRef)
      {
        await this.prisma.legalizingNotification.updateMany({
          where:{
            legalizingRefNo:request. notificationRef
          },
          data:{
            isNotified:true
          }
        });
      }


      await tx.actions.create({
        data: {
          action: 'APPROVED BY CENTRAL',
          modelName: 'LegalizingRequest',
          rowId: request.id,
          createdById: userId,
        },
      });

     
      await tx.legalizingRequest.update({
        where: { id: requestId },
        data: { status: RequestStatus.APPROVED_CENTRAL },
      });


     
      return  await tx.ownerFolder.update({
        where: { id: request.ownerFolderId },
        data: { 
          serialNum:request.serialNum,
          titleDeedNum:request.titleDeedNum,
          titleDeedFile:request.titleDeedFile,
          firstPointX:request.firstPointX,
          firstPointY:request.firstPointY,
          purposeId:request.purposeId,
          documentCategoryId:request.documentCategoryId
         }
      });

    });
  }


   async rejectBycentral(requestId: string,dto: RejectRequestDto, userId: string) {
    const request = await this.prisma.legalizingRequest.findUnique({ where: { id: requestId }});
    if (!request) throw new NotFoundException('Legalizing request not found');
    if (request.status !== RequestStatus.APPROVED_SUBCITY) throw new BadRequestException('Request is not in approval state!');
    if (request.centralAdminId !== userId) throw new ForbiddenException('You are not assigned to this task!');

    return this.prisma.$transaction(async (tx) => {

      await tx.actions.create({
        data: { 
          action: 'REJECTED BY CENTRAL',
          modelName:'LegalizingRequest',
          rowId:request.id,
          createdById:userId,
          comment:dto.comment
        }
      });

      return await tx.legalizingRequest.update({
        where: { id: request.id },
        data: { status: 'SUBMITTED',approveComment:dto.comment },

      });

    });



  }



  async getOneLegalizingRequest(id: string) {
    const item = await this.prisma.legalizingRequest.findUnique({
      where: { id },
      include: {
        ownerFolder: { 
          include: { 
            woreda: { include: { subcity: true } },
            owner: true 
          } 
        },
        documentCategory:true,
        prevDocumentCategory:true,
        purpose:true
      },
    });

    if (!item) {
      throw new NotFoundException('Legalizing request not found');
    }

    const actions=await this.prisma.actions.findMany({
      where: {
        modelName: "LegalizingRequest",
        rowId: id
      },
      include:{
        createdBy:true
      }
    });
    

    return {
      LegalizingRequestId: item.id,
      ownerFolderId: item.ownerFolderId,
      ownerName: item.ownerFolder.owner?.name ?? null,
      titleDeedNum: item.ownerFolder.titleDeedNum,
      newTitleDeedNum: item.titleDeedNum,
      oldName:item.name,
      oldDocumentCategory:item.prevDocumentCategory.name,
      newDocumentCategory:item.documentCategory.name,
      newDocumentCategoryId:item.documentCategoryId,
      newPurpose:item.purpose.name,
      newFirstPointX:item.firstPointX,
      newFirstPointY:item.firstPointY,
      newSerial:item.serialNum,
      newTitleDeedFile: item.titleDeedFile? await this.obs.getObjectUrl(item.titleDeedFile):null,
      status: item.status,
      subcityAdminId: item.subcityAdminId,
      centralAdminId: item.centralAdminId,
      subcityId: item.ownerFolder.woreda.subcityId,
      subcityName: item.ownerFolder.woreda.subcity?.name ?? null,
      woredaId: item.ownerFolder.woredaId,
      woredaName: item.ownerFolder.woreda?.name ?? null,
      reviewComment: item.reviewComment,
      approveComment: item.approveComment,
      description:item.description,
      titleDeedPurposeId:item.purposeId,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      notificationRef:item.notificationRef,
      actions
    };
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
    const canVerify = user.permissions?.includes('verify-legalizing-request') || false;
    const canApprove = user.permissions?.includes('approve-legalizing-request') || false;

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
      this.prisma.legalizingRequest.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          ownerFolder: { include: { woreda: { include: { subcity: true } }, owner: true,documentCategory:true } },
          purpose:true,
          documentCategory:true

        },
      }),
      this.prisma.legalizingRequest.count({ where }),
    ]);

    const flatItems = items.map((item) => ({
      LegalizingRequestId: item.id,
      ownerFolderId: item.ownerFolderId,
      ownerName: item.ownerFolder.owner?.name ?? null,
      titleDeedNum: item.titleDeedNum,
      serialNum: item.serialNum,
      documentCategoryName: item.documentCategory?.name ?? null,
      documentCategoryType: item.documentCategory?.categoryType ?? null,
      purpose:item.purpose.name,
      status: item.status,
      subcityAdminId: item.subcityAdminId,
      centralAdminId: item.centralAdminId,
      subcityId: item.ownerFolder.woreda.subcityId,
      subcityName: item.ownerFolder.woreda.subcity?.name ?? null,
      woredaId: item.ownerFolder.woredaId,
      woredaName: item.ownerFolder.woreda?.name ?? null,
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

  
  async getAllUncompletedLegalizingRequests(userId: string) {
    const requests = await this.prisma.legalizingRequest.findMany({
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
        purpose:true
        
      },
    });

    return requests.map((r) => ({
      LegalizingRequestId: r.id,
      ownerFolderId: r.ownerFolderId,
      serialNum: r.serialNum,
      titleDeedNum: r.titleDeedNum,
      ownerId: r.ownerFolder.ownerId,
      ownerName: r.ownerFolder.owner?.name ?? null,
      purpose:r.purpose.name,
      woredaId: r.ownerFolder.woredaId,
      subcityId: r.ownerFolder.woreda?.subcityId ?? null,
      woredaName: r.ownerFolder.woreda?.name ?? null,
      subcityName: r.ownerFolder.woreda?.subcity?.name ?? null,
      newTitleDeedNum: r.titleDeedNum,

      categoryId: r.ownerFolder.documentCategoryId,
      documentCategoryName: r.ownerFolder.documentCategory?.name ?? null,
      documentCategoryType: r.ownerFolder.documentCategory?.categoryType ?? null,

      status: r.status,
      subcityAdminId: r.subcityAdminId,
      centralAdminId: r.centralAdminId,
      description: r.description
    }));
  }

  async getAllUncompletedLegalizingRequestsCount(userId: string) {
    const count = await this.prisma.legalizingRequest.count({
      where: {
        OR: [
          { subcityAdminId: userId, status: 'SUBMITTED' },
          { centralAdminId: userId, status: 'APPROVED_SUBCITY' },
        ]
      },
    });

    return {count:count};
  }

  async getNextLegalizingVerificationApprovalTask(userId: string) {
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

    if (permissionNames.includes('verify-legalizing-request')) {
      assignedConditions.push({ subcityAdminId: userId, status: 'SUBMITTED' });
    }

    if (permissionNames.includes('approve-legalizing-request')) {
      assignedConditions.push({ centralAdminId: userId, status: 'APPROVED_SUBCITY' });
    }

    if (assignedConditions.length > 0) {
      const existingAssigned = await this.prisma.legalizingRequest.findFirst({
        where: { OR: assignedConditions },
      });
      if (existingAssigned) throw new BadRequestException('First complete your task');
    }

    const conditions: any[] = [];

    // Verify permission
    if (permissionNames.includes('verify-legalizing-request') && user.subcityId) {
      conditions.push({
        status: 'SUBMITTED',
        subcityAdminId: null,
        ownerFolder: { is: { woreda: { is: { subcityId: user.subcityId } } } },
      });
    }

    // Approve permission
    if (permissionNames.includes('approve-legalizing-request')) {
      conditions.push({
        status: 'APPROVED_SUBCITY',
        centralAdminId: null,
      });
    }

    if (conditions.length === 0) throw new BadRequestException("You don't have permission");

    const task = await this.prisma.legalizingRequest.findFirst({
      where: { OR: conditions },
      orderBy: { createdAt: 'asc' },
      include: {
        ownerFolder: {
          include: {
            owner: true,
            woreda: { include: { subcity: true } },
            documentCategory: true,
          },
        }
      },
    });

    if (!task) throw new BadRequestException('There is no new available task');

    // Assign the task to the user
    const updated = await this.prisma.legalizingRequest.update({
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
        }
      },
    });

    return {
      LegalizingRequestId: updated.id,
      ownerFolderId: updated.ownerFolderId,
      serialNum: updated.ownerFolder.serialNum,
      titleDeedNum: updated.titleDeedNum,
      ownerId: updated.ownerFolder.ownerId,
      ownerName: updated.ownerFolder.owner?.name ?? null,

      woredaId: updated.ownerFolder.woredaId,
      subcityId: updated.ownerFolder.woreda.subcityId,
      woredaName: updated.ownerFolder.woreda?.name ?? null,
      subcityName: updated.ownerFolder.woreda?.subcity?.name ?? null,

      categoryId: updated.ownerFolder.documentCategoryId,
      documentCategoryName: updated.ownerFolder.documentCategory?.name ?? null,
      documentCategoryType: updated.ownerFolder.documentCategory?.categoryType ?? null,
      newTitleDeed:updated.titleDeedNum,
      status: updated.status,
      subcityAdminId: updated.subcityAdminId,
      centralAdminId: updated.centralAdminId,
      description: updated.description
    };
  }

  async getNextLegalizingVerificationApprovalTaskCount(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
      },
    });

    if (!user || !user.role) return 0;

    const permissionNames = user.role.permissions.map((p) => p.permission.name);
    const conditions: any[] = [];

    if (permissionNames.includes('verify-legalizing-request') && user.subcityId) {
      conditions.push({
        status: 'SUBMITTED',
        subcityAdminId: null,
        ownerFolder: { is: { woreda: { is: { subcityId: user.subcityId } } } },
      });
    }

    if (permissionNames.includes('approve-legalizing-request')) {
      conditions.push({
        status: 'APPROVED_SUBCITY',
        centralAdminId: null,
      });
    }

    if (conditions.length === 0) return 0;

    return {count:await this.prisma.legalizingRequest.count({ where: { OR: conditions } })};
  }


  
  async findLegalizingNotification(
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


      const items= await this.prisma.legalizingNotification.findMany({
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          
      });

      const total = await this.prisma.legalizingNotification.count();

      return {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        items,
      };

  }


  async getLegalizingRequestByRefNo(refNo:string)
  {
      const notification=await this.prisma.legalizingNotification.findFirst({
        where:{
          legalizingRefNo:refNo
        }
      });

      if(!notification)
      {
        throw new BadRequestException("Invalid legalizing nofication refrence number!");
      }

      let documentCategory: DocumentCategory | null = null;

      if (notification?.newDocCategory?.trim()) {
        documentCategory = await this.prisma.documentCategory.findFirst({
          where: {
            name: notification.newDocCategory.trim(),
          },
        });
      }

      notification["documentCategory"]=documentCategory;

      let purpose: TitleDeedPurpose | null = null;

      if (notification?.purpose?.trim()) {
        purpose = await this.prisma.titleDeedPurpose.findFirst({
          where: {
            name: notification?.purpose?.trim(),
          },
        });
      }

      notification["realPurpose"]=purpose;

      return notification;
  }

  async getLegalizingRequestTitleDeedUrl(refNo:string)
  {
      const notification=await this.prisma.legalizingNotification.findFirst({
        where:{
          legalizingRefNo:refNo
        }
      });

      if(!notification)
      {
        throw new BadRequestException("Invalid legalizing nofication refrence number!");
      }

      

      return {url:await this.obs.getObjectUrl(notification.newTitleDeedFile)};
  }

  


}
