import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateChangeRequestDto } from './dto/create-change-request.dto';
import { CreateRequestDetailDto } from './dto/create-request-detail.dto';
import { VerifyRequestDto } from './dto/verify-request.dto';
import { RequestStatus, OwnerFolderStatus, ChangingOwnerFolderType, RequestType, DocumentStatus } from '@prisma/client';
import { ObsService } from 'src/obs/obs.service';
import { OwnerFolderService } from 'src/owner-folder/owner-folder.service';
import { CreateDocumentDto } from 'src/owner-folder/dto/create-document.dto';

@Injectable()
export class OwnerFolderModificationService {
  constructor(private prisma: PrismaService,private obs: ObsService,private ownerFolderService:OwnerFolderService) {}

  async createChangeRequest(dto: CreateChangeRequestDto, userId: string, file?: Express.Multer.File) {
    const ownerFolder = await this.prisma.ownerFolder.findUnique({ where: { id: dto.ownerFolderId } });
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

  

    return await this.prisma.changeRequest.create({
      data: {
        requestedById: userId,
        ownerFolderId: dto.ownerFolderId,
        description: dto.description,
        attachmentUrl:key==''? key:null,
      },
    });

  }

  async updateChangeRequest(id:string,dto: CreateChangeRequestDto, userId: string, file?: Express.Multer.File) {
 
    const request= await this.prisma.changeRequest.findFirst(
      {
        where:{
          id:id
        },
        include:{
          RequestDetail:true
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

  async deleteChangeRequest(id:string, userId: string)
  {  
    const request= await this.prisma.changeRequest.findFirst(
      {
        where:{
          id:id
        },
        include:{
          RequestDetail:true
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

    if(request.RequestDetail.length > 0 )
    {
      throw new BadRequestException('You can not delete this request type to transfer because you have added different file with this request. So first remove them!');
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

  async addRequestDetail(requestId: string, dto: CreateRequestDetailDto, userId: string, file?: Express.Multer.File) {
    const request = await this.prisma.changeRequest.findUnique({ where: { id: requestId }, include: { ownerFolder: true } });
    if (!request) throw new NotFoundException('Change request not found');
    if (request.requestedById !== userId) throw new ForbiddenException('Only creator can modify request details');
    if (request.status !== RequestStatus.CREATED) throw new BadRequestException('Request already submitted');


    if(dto.requestType == RequestType.DELETE || dto.requestType == RequestType.UPDATE)
    {
      if(!dto.targetDocumentId)
      {
        throw new BadRequestException(`Select document you want to ${dto.requestType} !`);
      }

      const targetDocument=await this.prisma.document.findFirst({
        where:{
          id:dto.targetDocumentId
        }
      });

      if(!targetDocument)
      {
        throw new BadRequestException(`Select valid document you want to ${dto.requestType} !`);
      }

      if(targetDocument.status!=DocumentStatus.APPROVED)
      {
        throw new BadRequestException(`Select valid approved document you want to ${dto.requestType} !`);
      }

      if(targetDocument.ownerFolderId != request.ownerFolderId)
      {
        throw new BadRequestException(`Select valid approved document from the same owner folder!`);
      }

    }

    let targetDocumentId='';

    if(dto.requestType == RequestType.ADD ||  dto.requestType == RequestType.UPDATE)
    {
      if(!file)
      {
        throw new BadRequestException(`Select valid file document you want to ${dto.requestType} !`);
      }

    
      const key = `owner-folders/${request.ownerFolderId}/${Date.now()}-${file.originalname}`;
      await this.obs.uploadObject(file.buffer, key, file.mimetype);

      const myDto: CreateDocumentDto = {
        name: dto.document_name,
        ownerFolderId: request.ownerFolderId,
        folderId: dto.folderId
      };

      const document = await this.ownerFolderService.addDocument(myDto, userId, file);


      targetDocumentId=document.id;
        
    }

    const detail = await this.prisma.requestDetail.create({
      data: {
        requestId,
        requestType: dto.requestType,
        targetDocumentId: dto.requestType != RequestType.ADD?dto.targetDocumentId:targetDocumentId,
        changeToDocumentId:  dto.requestType == RequestType.UPDATE?targetDocumentId:null,
      },
    });

    return detail;
  }

  async deleteRequestDetail(detailId:string, userId: string)
  {
      
      await this.prisma.$transaction(async (tx) => {
          const requestDetail = await tx.requestDetail.findUnique({
            where: { id: detailId },
            include: { request: true, changeToDocument: true },
          });

          if (!requestDetail)
            throw new NotFoundException('Invalid change request detail!');

          if (requestDetail.request.requestedById !== userId)
            throw new ForbiddenException('Only creator can modify request details');

          if (requestDetail.request.status !== RequestStatus.CREATED)
            throw new BadRequestException('Request already submitted');

          // delete request detail
          await tx.requestDetail.delete({ where: { id: detailId } });

          // delete temp document if created by this change
          if (
            requestDetail.changeToDocumentId &&
            requestDetail.changeToDocument?.status === 'CREATED'
          ) {
            await tx.document.delete({
              where: { id: requestDetail.changeToDocumentId },
            });
          }
        });



  }

  async submitRequest(requestId: string, userId: string) {
    const request = await this.prisma.changeRequest.findUnique({ where: { id: requestId }, include: { ownerFolder: true,RequestDetail:true } });
    if (!request) throw new NotFoundException('Change request not found');
    if (request.requestedById !== userId) throw new ForbiddenException('Only creator can submit request');
    if (request.status !== RequestStatus.CREATED) throw new BadRequestException('Only CREATED request can be submitted');

    // Ensure OwnerFolder has not been disabled
    if (request.ownerFolder.status === OwnerFolderStatus.DISABLED) throw new BadRequestException('Cannot submit request for disabled OwnerFolder');


    if(request.RequestDetail.length==0)
    {
      throw new NotFoundException('You have to add atleast one document you want to add or replace or delete!');
    }

    return this.prisma.$transaction(async (tx) => {
        for (const detail of request.RequestDetail) {
          if (detail.changeToDocumentId != null) {
            await tx.document.update({
              where: {
                id: detail.changeToDocumentId, // ⚠️ Make sure this is the correct field!
              },
              data: {
                status: DocumentStatus.SUBMITTED,
              },
            });
          }
        }

        return tx.changeRequest.update({
          where: { id: requestId },
          data: {
            status: RequestStatus.SUBMITTED,
          },
        });
      });
  }


  async verifyRequestDetail(detailId:string, userId: string)
  {
      
      return await this.prisma.$transaction(async (tx) => {
          const requestDetail = await tx.requestDetail.findUnique({
            where: { id: detailId },
            include: { request: true, changeToDocument: true },
          });

          if (!requestDetail)
            throw new NotFoundException('Invalid change request detail!');

          if (requestDetail.request.subcityAdminId !== userId)
            throw new ForbiddenException('You are not assigned to verification of this request');

          if (requestDetail.request.status !== RequestStatus.SUBMITTED)
            throw new BadRequestException('This request is not submitted for verification and submission');

          // delete request detail
          return await tx.requestDetail.update({ where: { id: detailId } ,data:{
            status:RequestStatus.APPROVED_SUBCITY
          }});

      });

  }



  async rejectRequestDetail(detailId:string, dto:VerifyRequestDto, userId: string)
  {
      
      return await this.prisma.$transaction(async (tx) => {
          const requestDetail = await tx.requestDetail.findUnique({
            where: { id: detailId },
            include: { request: true, changeToDocument: true },
          });

          if (!requestDetail)
            throw new NotFoundException('Invalid change request detail!');

          if (requestDetail.request.subcityAdminId !== userId)
            throw new ForbiddenException('You are not assigned to verification of this request');

          if (requestDetail.request.status !== RequestStatus.SUBMITTED)
            throw new BadRequestException('This request is not submitted for verification and submission');

          // delete request detail
          return await tx.requestDetail.update({ where: { id: detailId } ,data:{
            reviewComment:dto.comment
          }});

        });



  }





  // Subcity verification of each request detail
  async verifyBySubcity(requestId: string, dto: VerifyRequestDto, userId: string) {
    const request = await this.prisma.changeRequest.findUnique({ where: { id: requestId },include:{
      RequestDetail:true
    }});
    if (!request) throw new NotFoundException('Change request not found');
    if (request.status !== RequestStatus.SUBMITTED) throw new BadRequestException('Request is not in verification state!');
    if (request.subcityAdminId !== userId) throw new ForbiddenException('You are not assigned to this task!');


    for(const detail of request.RequestDetail)
    {
      if(detail.status != RequestStatus.APPROVED_SUBCITY)
      {
        throw new ForbiddenException('First verify all changes under this request!');
      }
    }

    return this.prisma.$transaction(async (tx) => {
 
      await tx.requestDetail.update({ where: { id:requestId }, data: { status: RequestStatus.APPROVED_SUBCITY } });
     
      return { ok: true };

    });

  }



  async approveRequestDetail(detailId:string, userId: string)
  {
      
      return await this.prisma.$transaction(async (tx) => {
          const requestDetail = await tx.requestDetail.findUnique({
            where: { id: detailId },
            include: { request: true, changeToDocument: true },
          });

          if (!requestDetail)
            throw new NotFoundException('Invalid change request detail!');

          if (requestDetail.request.subcityAdminId !== userId)
            throw new ForbiddenException('You are not assigned to approval of this request');

          if (requestDetail.request.status !== RequestStatus.APPROVED_SUBCITY)
            throw new BadRequestException('This request is not verified for approval');

          // delete request detail
          return await tx.requestDetail.update({ where: { id: detailId } ,data:{
            status:RequestStatus.APPROVED_SUBCITY
          }});

        });



  }



  async rejectApproveRequestDetail(detailId:string, dto:VerifyRequestDto, userId: string)
  {
      
      return await this.prisma.$transaction(async (tx) => {
          const requestDetail = await tx.requestDetail.findUnique({
            where: { id: detailId },
            include: { request: true, changeToDocument: true },
          });

          if (!requestDetail)
            throw new NotFoundException('Invalid change request detail!');

          if (requestDetail.request.subcityAdminId !== userId)
            throw new ForbiddenException('You are not assigned to approval of this request');

          if (requestDetail.request.status !== RequestStatus.APPROVED_SUBCITY)
            throw new BadRequestException('This request is not verified for approval');

          // delete request detail
          return await tx.requestDetail.update({ where: { id: detailId } ,data:{
            approveComment:dto.comment
          }});

        });



  }

  async approveByCentral(requestId: string, dto: VerifyRequestDto, userId: string) {
    const request = await this.prisma.changeRequest.findUnique({ where: { id: requestId }, include: { ownerFolder: true, RequestDetail: true }});
    if (!request) throw new NotFoundException('Invalid change request!');
    if (request.status !== RequestStatus.APPROVED_SUBCITY) throw new BadRequestException('Request is not in approval state for central admin');
    if (request.centralAdminId !== userId) throw new ForbiddenException('You are not assigned to this approval task!');

    
    for(const detail of request.RequestDetail)
    {
      if(detail.status != RequestStatus.APPROVED_CENTRAL)
      {
        throw new ForbiddenException('First approve all changes under this request!');
      }
    }

    return this.prisma.$transaction(async (tx) => {
        for (const detail of request.RequestDetail) {
          if (detail.requestType === 'ADD') {
            await tx.document.update({ where: { id: detail.targetDocumentId }, data: { status: 'APPROVED' } });
          } else if (detail.requestType === 'UPDATE') {
            if (detail.changeToDocumentId) {
              await tx.document.update({ where: { id: detail.changeToDocumentId }, data: { status: DocumentStatus.APPROVED } });
            }
            await tx.document.update({ where: { id: detail.targetDocumentId }, data: { status: DocumentStatus.DELETED } });
          } else if (detail.requestType === 'DELETE') {
            await tx.document.update({ where: { id: detail.targetDocumentId }, data: { status: DocumentStatus.DELETED} });
          }
          await tx.requestDetail.update({ where: { id: detail.id }, data: { status: RequestStatus.APPROVED_CENTRAL, approveComment: dto.comment } });
        }

        await tx.changeRequest.update({ where: { id: requestId }, data: { status: RequestStatus.APPROVED_CENTRAL, approveComment: dto.comment } });
      
      return { ok: true };
    });
  }


}
