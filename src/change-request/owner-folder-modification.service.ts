import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateChangeRequestDto } from './dto/create-change-request.dto';
import { RequestStatus, OwnerFolderStatus, ChangingOwnerFolderType, RequestType, DocumentStatus, RaisedIssue, RoleHasPermission, Folder } from '@prisma/client';
import { ObsService } from 'src/obs/obs.service';
import { OwnerFolderService } from 'src/owner-folder/owner-folder.service';
import { RejectRequestDto } from './dto/reject-request.dto';

@Injectable()
export class OwnerFolderModificationService {

  constructor(private prisma: PrismaService,private obs: ObsService,private ownerFolderService:OwnerFolderService) {}


  async createChangeRequest(dto: CreateChangeRequestDto, userId: string, file?: Express.Multer.File) {
    const ownerFolder = await this.prisma.ownerFolder.findUnique({ where: { id: dto.ownerFolderId },include:{woreda:true} });
    if (!ownerFolder) throw new NotFoundException('Owner folder not found!');
    if (ownerFolder.status !== OwnerFolderStatus.APPROVED) throw new BadRequestException('Only approved owner folders can have change requests');

    const otherRequest= await this.prisma.changeRequest.findFirst(
      {
        where:{
          ownerFolderId:dto.ownerFolderId,
          NOT:{status:RequestStatus.APPROVED_CENTRAL}
        }
      }
    );

    if(otherRequest)
    {
      throw new BadRequestException('There is another change request for this owner folder!');
    }

    let key='';

    if(file)
    {
      key = `owner-folders/${dto.ownerFolderId}/${Date.now()}-${file.originalname}`;
      await this.obs.uploadObject(file.buffer, key, file.mimetype);
    }    


    const assignedTo=await this.prisma.user.findFirst({
      where:{
        id:dto.assignedTo
      },
      include:{
         role:{
          include:{
            permissions:{
              include:{
                permission:true
              }
            }
          }
         }
      }

    });

    if(!assignedTo)
    {
        throw new BadRequestException('Select the encoder to assign!');
    }

    if(assignedTo.subcityId != ownerFolder.woreda.subcityId)
    {
        throw new BadRequestException('Select the encoder from the same subcity!');
    }

    if(!assignedTo.role || await this.checkPermissionExist(assignedTo.role.permissions,"encode-change-request"))
    {
      throw new BadRequestException('Select encoder have no permission of change request encoding!');
    }

    

    const raisedIssue=await this.prisma.raisedIssue.findFirst({
      where:{
        issueRefNo:dto.raisedIssueRefNo
      }
    });

    if(!raisedIssue)
    {
      throw new BadRequestException('Select valid raised issue reference number!');
    }

    if(raisedIssue.isNotified)
    {
      throw new BadRequestException('This refrence number is already used for change request!');
    }

    return await this.prisma.changeRequest.create({
      data: {
        requestedById: userId,
        ownerFolderId: dto.ownerFolderId,
        subcityAdminId:userId,
        description: dto.description,
        attachmentUrl:key==''? key:null,
        assignedToId:dto.assignedTo,
        raisedIssueId:raisedIssue.id
      },
    });

  }


  async updateChangeRequest(id:string,dto: CreateChangeRequestDto, userId: string, file?: Express.Multer.File) {
 
    const request= await this.prisma.changeRequest.findFirst(
      {
        where:{
          id:id
        }
      }
    );

    if(!request)
    {
      throw new BadRequestException('Invalid change request to update!');
    }

    if(request.status != RequestStatus.CREATED)
    {
      throw new BadRequestException('This request is already submitted for verification and approval!');
    }

    if(request.requestedById != userId)
    {
      throw new BadRequestException('This request is not created by you!');
    }


    const ownerFolder = await this.prisma.ownerFolder.findUnique({ where: { id: dto.ownerFolderId },include:{woreda:true} });

    if (!ownerFolder) throw new NotFoundException('Owner folder not found!');

    let key='';

    if(file)
    {
      key = `owner-folders/${dto.ownerFolderId}/${Date.now()}-${file.originalname}`;
      await this.obs.uploadObject(file.buffer, key, file.mimetype);
    }    


    if(request.attachmentUrl)
    {
      await this.obs.deleteObject(request.attachmentUrl);
    }


    const assignedTo=await this.prisma.user.findFirst({
      where:{
        id:dto.assignedTo
      },
      include:{
         role:{
          include:{
            permissions:{
              include:{
                permission:true
              }
            }
          }
         }
      }

    });

    if(!assignedTo)
    {
        throw new BadRequestException('Select the encoder to assign!');
    }


    if(assignedTo.subcityId != ownerFolder.woreda.subcityId)
    {
        throw new BadRequestException('Select the encoder from the same subcity!');
    }

    if(!assignedTo.role || await this.checkPermissionExist(assignedTo.role.permissions,"encode-change-request"))
    {
      throw new BadRequestException('Select encoder have no permission of change request encoding!');
    }

    let raisedIssue: RaisedIssue | null = null;

    if(dto.raisedIssueRefNo)
    {

      raisedIssue=await this.prisma.raisedIssue.findFirst({
        where:{
          issueRefNo:dto.raisedIssueRefNo
        }
      });

      if(!raisedIssue)
      {
        throw new BadRequestException('Select valid raised issue reference number!');
      }

      if(raisedIssue.isNotified)
      {
        throw new BadRequestException('This refrence number is already used for change request!');
      }

    }


    return await this.prisma.changeRequest.update({
      where:{
        id:id
      },
      data: {
        description: dto.description,
        attachmentUrl:key==''? key:null,
      },
    });

  }


  async checkPermissionExist(permissions:RoleHasPermission[],permission:string)
  {
      const _permission=await this.prisma.permission.findFirst({
        where:{
          name:permission
        }
      });

      if(!_permission)
      {
        return false;
      }

      let isExist=false;
      for(const per of permissions)
      {
        if(per.permissionId == _permission.id)
        {
          isExist=true;
        }
      }
      return isExist;
  }


  async deleteChangeRequest(id:string, userId: string)
  {  
    const request= await this.prisma.changeRequest.findFirst(
      {
        where:{
          id:id
        }
      }
    );

    if(!request)
    {
      throw new BadRequestException('Invalid change request to update!');
    }

    if(request.status != RequestStatus.CREATED)
    {
      throw new BadRequestException('This request is already submitted for verification and approval!');
    }


    if(request.requestedById != userId)
    {
      throw new BadRequestException('This request is not created by you!');
    }


    if(request.attachmentUrl)
    {
      await this.obs.deleteObject(request.attachmentUrl);
    }

    return await this.prisma.changeRequest.delete({
      where:{
        id:id
      }
    });

  }



  async submitRequest(requestId: string, userId: string) {
    const request = await this.prisma.changeRequest.findUnique({ where: { id: requestId }, include: { ownerFolder: true,documents:true} });
    if (!request) throw new NotFoundException('Change request not found');
    if (request.assignedToId !== userId) throw new ForbiddenException('Only assigned encoder can submit request');
    if (request.status !== RequestStatus.CREATED) throw new BadRequestException('Already submitted');

    if (request.ownerFolder.status === OwnerFolderStatus.DISABLED) throw new BadRequestException('Cannot submit request for disabled OwnerFolder');



    return this.prisma.$transaction(async (tx) => {

         await tx.actions.create({
          data: { 
            action: 'SUBMITTED',
            modelName:'ChangeRequest',
            rowId:request.id,
            createdById:userId
          }
        });

        for (const doc of request.documents) {
            await tx.document.update({
              where: {
                id: doc.id, 
              },
              data: {
                status: DocumentStatus.SUBMITTED,
              },
            });
        }

        return tx.changeRequest.update({
          where: { id: requestId },
          data: {
            status: RequestStatus.SUBMITTED,
          },
        });
      });
  }


  async verifyBySubcity(requestId: string, userId: string) {
    const request = await this.prisma.changeRequest.findUnique({ where: { id: requestId },include:{documents:true}});
    if (!request) throw new NotFoundException('Change request not found');
    if (request.status !== RequestStatus.SUBMITTED) throw new BadRequestException('Request is not in verification state!');
    if (request.subcityAdminId !== userId) throw new ForbiddenException('You are not assigned to this task!');


    for(const doc of request.documents)
    {
      if(doc.status != DocumentStatus.VERIFIED)
      {
        throw new ForbiddenException('First verify all added documentr this request!');
      }
    }

     
     return this.prisma.$transaction(async (tx) => {

        await tx.actions.create({
          data: { 
            action: 'VERIFIED',
            modelName:'ChangeRequest',
            rowId:request.id,
            createdById:userId
          }
        });

        return await this.prisma.changeRequest.update({ where: { id:requestId }, data: { status: RequestStatus.APPROVED_SUBCITY } });

      });


  }


  async rejectBySubcity(requestId: string,dto: RejectRequestDto, userId: string) {

    const request = await this.prisma.changeRequest.findUnique({ where: { id: requestId }});

    if (!request) throw new NotFoundException('Change request not found');

    if (request.status !== RequestStatus.SUBMITTED) throw new BadRequestException('Request is not in verification state!');

    if (request.subcityAdminId !== userId) throw new ForbiddenException('You are not assigned to this task!');

    return this.prisma.$transaction(async (tx) => {

      await tx.actions.create({
        data: { 
          action: 'REJECTED BY SUBCITY',
          modelName:'ChangeRequest',
          rowId:request.id,
          createdById:userId,
          comment:dto.comment
        }
      });

      return await tx.changeRequest.update({
        where: { id: request.id },
        data: { status: 'CREATED',reviewComment:dto.comment },
      });

    });



  }



  async approveByCentral(requestId: string, userId: string) {
    const request = await this.prisma.changeRequest.findUnique({ where: { id: requestId }, include: { ownerFolder: true, documents: true }});
    if (!request) throw new NotFoundException('Invalid change request!');
    if (request.status !== RequestStatus.APPROVED_SUBCITY) throw new BadRequestException('Request is not in approval state for central admin');
    if (request.centralAdminId !== userId) throw new ForbiddenException('You are not assigned to this approval task!');

    
    for(const doc of request.documents)
    {
      if(doc.status != DocumentStatus.APPROVED)
      {
        throw new ForbiddenException('First approve all added files under this request!');
      }
    }


    return this.prisma.$transaction(async (tx) => {

        await tx.actions.create({
        data: { 
          action: 'APPROVED',
          modelName:'ChangeRequest',
          rowId:request.id,
          createdById:userId
        }
      });

      return await this.prisma.changeRequest.update({ where: { id:requestId }, data: { status: RequestStatus.APPROVED_SUBCITY } });

    });

  }
  


  async rejectBycentral(requestId: string,dto: RejectRequestDto, userId: string) {
    const request = await this.prisma.changeRequest.findUnique({ where: { id: requestId }});
    if (!request) throw new NotFoundException('Change request not found');
    if (request.status !== RequestStatus.APPROVED_SUBCITY) throw new BadRequestException('Request is not in approval state!');
    if (request.centralAdminId !== userId) throw new ForbiddenException('You are not assigned to this task!');

    return this.prisma.$transaction(async (tx) => {

      await tx.actions.create({
        data: { 
          action: 'REJECTED BY CENTRAL',
          modelName:'ChangeRequest',
          rowId:request.id,
          createdById:userId,
          comment:dto.comment
        }
      });

      return await tx.changeRequest.update({
        where: { id: request.id },
        data: { status: 'SUBMITTED',approveComment:dto.comment },

      });

    });



  }


  async getChangeRequestEncoder(userId: string) {
    // get current user's subcity
    const currentUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { subcityId: true },
    });

    if (!currentUser?.subcityId) {
      return [];
    }

    return this.prisma.user.findMany({
      where: {
        id: {
          not: userId, 
        },
        subcityId: currentUser.subcityId, 
        isDeleted: false,
        isActive: true,
        role: {
          permissions: {
            some: {
              permission: {
                name: 'create-owner-folder',
              },
            },
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
      select: {
        id: true,
        name: true,
        phone: true
      
      },
    });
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
    // DEFAULT visibility
    // --------------------------------------
    where.OR = [
      { requestedById: user.id },
      { assignedToId: user.id },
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
      this.prisma.changeRequest.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          ownerFolder: { include: { woreda: { include: { subcity: true } },documentCategory:true, owner: true } },
          assignedTo:true,
          requestedBy:true
        },
      }),
      this.prisma.changeRequest.count({ where }),
    ]);

    const flatItems = items.map((item) => ({
      changeRequestId: item.id,
      ownerFolderId: item.ownerFolderId,
      ownerName: item.ownerFolder.owner?.name ?? null,
      titleDeedNum: item.ownerFolder.titleDeedNum,
      serialNum: item.ownerFolder.serialNum,
      name: item.ownerFolder.name,

      assignedTo: item.assignedToId,

      assignedToName:item.assignedTo.name,
      attachmentUrl: item.attachmentUrl,
      requestedById:item.requestedById,
      requestedByName:item.requestedBy.name,
      
      status: item.status,
      subcityAdminId: item.subcityAdminId,
      centralAdminId: item.centralAdminId,
      subcityId: item.ownerFolder.woreda.subcityId,
      subcityName: item.ownerFolder.woreda.subcity?.name ?? null,
      woredaId: item.ownerFolder.woredaId,
      woredaName: item.ownerFolder.woreda?.name ?? null,
      categoryId: item.ownerFolder.documentCategoryId,
      categoryName: item.ownerFolder.documentCategory.name,
      categoryType: item.ownerFolder.documentCategory.categoryType,
      ownerId: item.ownerFolder.ownerId,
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
  
  async getAllUncompletedChangeRequests(userId: string) {
    const requests = await this.prisma.changeRequest.findMany({
      where: {
        OR: [
          { subcityAdminId: userId, status: 'SUBMITTED' },
          { centralAdminId: userId, status: 'APPROVED_SUBCITY' },
          { assignedToId: userId, status: 'CREATED' },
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
        assignedTo:true,
        requestedBy:true
        
      },
    });

    return requests.map((r) => ({
      changeRequestId: r.id,
      ownerFolderId: r.ownerFolderId,
      ownerName: r.ownerFolder.owner?.name ?? null,
      titleDeedNum: r.ownerFolder.titleDeedNum,
      serialNum: r.ownerFolder.serialNum,
      name: r.ownerFolder.name,
      assignedTo:r.assignedToId,
      assignedToName:r.assignedTo.name,
      attachmentUrl: r.attachmentUrl,
      requestedById:r.requestedById,
      requestedByName:r.requestedBy.name,
      status:r.status,
      subcityAdminId:r.subcityAdminId,
      centralAdminId:r.centralAdminId,
      subcityId:r.ownerFolder.woreda.subcityId,
      subcityName:r.ownerFolder.woreda.subcity.name,
      woredaId: r.ownerFolder.woredaId,
      woredaName: r.ownerFolder.woreda.name,
      categoryId: r.ownerFolder.documentCategoryId,
      categoryName: r.ownerFolder.documentCategory.name,
      ownerId: r.ownerFolder.ownerId,
      reviewComment: r.reviewComment,
      approveComment: r.approveComment,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt

    }));
  }

  async getAllUncompletedChangeRequestsCount(userId: string) {
    const count = await this.prisma.changeRequest.count({
      where: {
        OR: [
          { subcityAdminId: userId, status: 'SUBMITTED' },
          { centralAdminId: userId, status: 'APPROVED_SUBCITY' },
          { assignedToId: userId, status: 'CREATED' },
        ],
      },
    });

    return {count:count};
  }

  async getNextChangeVerificationApprovalTask(userId: string) {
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

    if (permissionNames.includes('verify-change-request')) {
      assignedConditions.push({ subcityAdminId: userId, status: 'SUBMITTED' });
    }

    if (permissionNames.includes('approve-change-request')) {
      assignedConditions.push({ centralAdminId: userId, status: 'APPROVED_SUBCITY' });
    }

    if (assignedConditions.length > 0) {
      const existingAssigned = await this.prisma.changeRequest.findFirst({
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

    const task = await this.prisma.changeRequest.findFirst({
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
    const updated = await this.prisma.changeRequest.update({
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
      transferRequestId: updated.id,
      ownerFolderId: updated.ownerFolderId,
      serialNum: updated.ownerFolder.serialNum,
      titleDeedNum: updated.ownerFolder.titleDeedNum,
      ownerId: updated.ownerFolder.ownerId,
      ownerName: updated.ownerFolder.owner?.name ?? null,

      woredaId: updated.ownerFolder.woredaId,
      subcityId: updated.ownerFolder.woreda.subcityId,
      woredaName: updated.ownerFolder.woreda?.name ?? null,
      subcityName: updated.ownerFolder.woreda?.subcity?.name ?? null,

      categoryId: updated.ownerFolder.documentCategoryId,
      documentCategoryName: updated.ownerFolder.documentCategory?.name ?? null,
      documentCategoryType: updated.ownerFolder.documentCategory?.categoryType ?? null,
      status: updated.status,
      subcityAdminId: updated.subcityAdminId,
      centralAdminId: updated.centralAdminId,
      description: updated.description,
      attachmentUrl: updated.attachmentUrl,
    };
  }

  async getNextChangeVerificationApprovalTaskCount(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
      },
    });

    if (!user || !user.role) return 0;

    const permissionNames = user.role.permissions.map((p) => p.permission.name);
    const conditions: any[] = [];

    if (permissionNames.includes('verify-change-request') && user.subcityId) {
      conditions.push({
        status: 'SUBMITTED',
        subcityAdminId: null,
        ownerFolder: { is: { woreda: { is: { subcityId: user.subcityId } } } },
      });
    }

    if (permissionNames.includes('approve-change-request')) {
      conditions.push({
        status: 'APPROVED_SUBCITY',
        centralAdminId: null,
      });
    }

    if (conditions.length === 0) return 0;

    return {count:await this.prisma.changeRequest.count({ where: { OR: conditions } })};
  }


  async findRaisedIssue(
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


    const items= await this.prisma.raisedIssue.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        
    });

    const total = await this.prisma.raisedIssue.count();

    return {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      items,
    };

  }


  async getChangeRequestById(requestId:string,userId:string)
  {
    const request=await this.prisma.changeRequest.findFirst(
      {
        where:{
          id:requestId
        },
        include:{
          ownerFolder:{
            include:{
              owner:true,
              woreda:{
                include:{
                  subcity:true
                }
              },
              documentCategory:true
            }
          },
          assignedTo:true,
          requestedBy:true,
          raisedIssue:true,
          documents:true
        }
      }
    );

    if(!request)
    {
      throw new BadRequestException("Invalid change request!");
    }

    let action: string | null = null;

    if(request.assignedToId==userId && request.status == RequestStatus.CREATED)
    {
      action="SUBMIT";
    }
    else if(request.subcityAdminId==userId && request.status == RequestStatus.SUBMITTED)
    {
      action="VERIFY";
    }
     else if(request.centralAdminId==userId && request.status == RequestStatus.APPROVED_SUBCITY)
    {
      action="APPROVE";
    }

    const actions = await this.prisma.actions.findMany({
      where: {
        modelName: "ChangeRequest",
        rowId: request.id
      },
      include:{
        createdBy:true
      }
    });
    

    return {
        "changeRequestId":request.id,
        "ownerFolderId": request.ownerFolderId,
        "ownerName": request.ownerFolder.owner.name,
        "titleDeedNum": request.ownerFolder.titleDeedNum,
        "serialNum": request.ownerFolder.serialNum,
        "name": request.ownerFolder.name,
        "assignedTo": request.assignedToId,
        "assignedToName": request.assignedTo.name,
        "attachmentUrl": request.attachmentUrl,
        "requestedById": request.requestedById,
        "requestedByName": request.requestedBy.name,
        "status": request.status,
        "subcityAdminId": request.subcityAdminId,
        "centralAdminId": request.centralAdminId,
        "subcityId": request.ownerFolder.woreda.subcityId,
        "subcityName":  request.ownerFolder.woreda.subcity.name,
        "woredaId": request.ownerFolder.woredaId,
        "woredaName": request.ownerFolder.woreda.name,
        "categoryId": request.ownerFolder.documentCategoryId,
        "categoryName": request.ownerFolder.documentCategory.name,
        "categoryType": request.ownerFolder.documentCategory.categoryType,
        "ownerId": request.ownerFolder.ownerId,
        "reviewComment": request.reviewComment,
        "approveComment": request.approveComment,
        "createdAt": request.createdAt,
        "updatedAt":request.updatedAt,
        "raisedIssue":request.raisedIssue,
        "documents": await Promise.all(
          request.documents.map(async (doc) => ({
            ...doc,
            url: await this.getDocumentUrl(doc.id),
          }))
        ),
        action:action,
        actionHistorys:actions

    };


  }


  async getDocumentUrl(documentId: string) {
    const document = await this.prisma.document.findFirst({
      where: { id: documentId },
      include: { folder: true },
    });

    if (!document || !document.folder) {
      return '';
    }

    let pathParts: string[] = [];
    let folder: Folder | null = document.folder;

    while (folder) {
      pathParts.unshift(folder.name);

      if (!folder.parentId) break;

      folder = await this.prisma.folder.findFirst({
        where: { id: folder.parentId },
      });
    }

    return "/"+pathParts.join('/');
  }





}
