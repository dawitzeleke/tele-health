import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateChangeRequestDto } from './dto/create-change-request.dto';
import { RequestStatus, OwnerFolderStatus, ChangingOwnerFolderType, RequestType, DocumentStatus, RaisedIssue, RoleHasPermission } from '@prisma/client';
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

    let raisedIssue: RaisedIssue | null = null;

    if(dto.raisedIssueRefNo)
    {

      raisedIssue=await this.prisma.raisedIssue.findFirst({
        where:{
          id:dto.raisedIssueRefNo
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

    return await this.prisma.changeRequest.create({
      data: {
        requestedById: userId,
        ownerFolderId: dto.ownerFolderId,
        subcityAdminId:userId,
        description: dto.description,
        attachmentUrl:key==''? key:null,
        assignedToId:dto.assignedTo,
        raisedIssueId:raisedIssue?raisedIssue.id:null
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
          id:dto.raisedIssueRefNo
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

    return await this.prisma.changeRequest.update({ where: { id:requestId }, data: { status: RequestStatus.APPROVED_SUBCITY } });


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

    return await this.prisma.changeRequest.update({ where: { id: requestId }, data: { status: RequestStatus.APPROVED_CENTRAL} });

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
        phone: true,
        role: {
          select: {
            name: true,
          },
        },
      },
    });
  }




}
