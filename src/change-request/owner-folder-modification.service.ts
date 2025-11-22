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

  // Create a change request (transfer or modification)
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

    if(dto.requestType == ChangingOwnerFolderType.TRANSFER)
    {
       if(!dto.transferTo)
       {
          throw new BadRequestException('Select owner to whom you want to transfer this property!');
       }
       const owner=await this.prisma.owner.findFirst({
        where:{
          id:dto.transferTo
        }
       });
       
       if(!owner)
       {
          throw new NotFoundException('Select valid owner to whom you want to transfer this property!');

       }

       if(!dto.tranferType)
       {
          throw new BadRequestException("Select type of transfe want to transfer this property!");
       }


    }

    const isTransfering=dto.requestType == ChangingOwnerFolderType.TRANSFER;
    return await this.prisma.changeRequest.create({
      data: {
        requestedById: userId,
        requestType: dto.requestType,
        ownerFolderId: dto.ownerFolderId,
        transferTo: isTransfering?dto.transferTo:null,
        tranferType: isTransfering?dto.tranferType:null,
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

    if(dto.requestType == ChangingOwnerFolderType.TRANSFER)
    {

        if(request.RequestDetail.length > 0 )
        {
          throw new BadRequestException('You can not change this request type to transfer because you have added different file with this request. So first remove them!');
        }

        if(!dto.transferTo)
        {
            throw new BadRequestException('Select owner to whom you want to transfer this property!');
        }

        const owner=await this.prisma.owner.findFirst({
          where:{
            id:dto.transferTo
          }
        });
        
        if(!owner)
        {
            throw new NotFoundException('Select valid owner to whom you want to transfer this property!');
        }

        if(!dto.tranferType)
        {
            throw new BadRequestException("Select type of transfe want to transfer this property!");
        }


    }

    if(request.attachmentUrl)
    {
      await this.obs.deleteObject(request.attachmentUrl);
    }


    const isTransfering=dto.requestType == ChangingOwnerFolderType.TRANSFER;

    return await this.prisma.changeRequest.update({
      where:{
        id:id
      },
      data: {
        requestType: dto.requestType,
        transferTo: isTransfering?dto.transferTo:null,
        tranferType: isTransfering?dto.tranferType:null,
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

  // Add request details for a modification (file add/update/delete)
  async addRequestDetail(requestId: string, dto: CreateRequestDetailDto, userId: string, file?: Express.Multer.File) {
    const request = await this.prisma.changeRequest.findUnique({ where: { id: requestId }, include: { ownerFolder: true } });
    if (!request) throw new NotFoundException('Change request not found');
    if (request.requestedById !== userId) throw new ForbiddenException('Only creator can modify request details');
    if (request.status !== RequestStatus.CREATED) throw new BadRequestException('Request already submitted');

    if(request.requestType != ChangingOwnerFolderType.MODIFICATION)
    {
      throw new BadRequestException('You can add detail only for modification request!');
    }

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





  async deleteRequestDetail(requestId:string, userId: string)
  {
      
      const request = await this.prisma.changeRequest.findUnique({ where: { id: requestId }, include: { ownerFolder: true,RequestDetail:true } });
      
      if (!request) throw new NotFoundException('Change request not found');
      
      if (request.requestedById !== userId) throw new ForbiddenException('Only creator can modify request details');
      
      if (request.status !== RequestStatus.CREATED) throw new BadRequestException('Request already submitted');

      if(request.RequestDetail.length >0)
      {
        throw new BadRequestException('First remove all files under this request');
      }

      return await this.prisma.changeRequest.delete({
        where:{
          id:requestId
        }
      });

  }

  // Submit request: change request becomes visible to subcity admin
  async submitRequest(requestId: string, userId: string, subcityAdminId?: string, centralAdminId?: string) {
    const request = await this.prisma.changeRequest.findUnique({ where: { id: requestId }, include: { ownerFolder: true } });
    if (!request) throw new NotFoundException('Change request not found');
    if (request.requestedById !== userId) throw new ForbiddenException('Only creator can submit request');
    if (request.status !== RequestStatus.CREATED) throw new BadRequestException('Only CREATED request can be submitted');

    // Ensure OwnerFolder has not been disabled
    if (request.ownerFolder.status === OwnerFolderStatus.DISABLED) throw new BadRequestException('Cannot submit request for disabled OwnerFolder');

    return this.prisma.changeRequest.update({
      where: { id: requestId },
      data: {
        status: RequestStatus.SUBMITTED,
        subcityAdminId: subcityAdminId || request.subcityAdminId,
        centralAdminId: centralAdminId || request.centralAdminId,
      },
    });
  }

  // Subcity verification of each request detail
  async verifyBySubcity(requestId: string, dto: VerifyRequestDto, userId: string) {
    const request = await this.prisma.changeRequest.findUnique({ where: { id: requestId }});
    if (!request) throw new NotFoundException('Change request not found');
    if (request.status !== RequestStatus.SUBMITTED) throw new BadRequestException('Request is not in SUBMITTED state');
    if (request.subcityAdminId !== userId) throw new ForbiddenException('Not assigned subcity admin');

    return this.prisma.$transaction(async (tx) => {
      if (dto.approve) {
        await tx.requestDetail.updateMany({ where: { requestId, status: RequestStatus.CREATED }, data: { status: RequestStatus.APPROVED_SUBCITY } });
        await tx.changeRequest.update({ where: { id: requestId }, data: { status: RequestStatus.APPROVED_SUBCITY } }); // next step ready for central approval
      } else {
        await tx.requestDetail.updateMany({ where: { requestId, status: RequestStatus.CREATED }, data: { status: RequestStatus.CREATED } });
        await tx.changeRequest.update({ where: { id: requestId }, data: { status: RequestStatus.CREATED, reviewComment: dto.comment } });
      }
      return { ok: true };
    });
  }

  // Central approval: apply changes
  async approveByCentral(requestId: string, dto: VerifyRequestDto, userId: string) {
    const request = await this.prisma.changeRequest.findUnique({ where: { id: requestId }, include: { ownerFolder: true, RequestDetail: true }});
    if (!request) throw new NotFoundException('Change request not found');
    if (request.status !== RequestStatus.APPROVED_CENTRAL) throw new BadRequestException('Request is not in APPROVED state for central admin');
    if (request.centralAdminId !== userId) throw new ForbiddenException('Not assigned central admin');

    return this.prisma.$transaction(async (tx) => {
      if (dto.approve) {
        // Apply modifications to documents
        for (const detail of request.RequestDetail) {
          if (detail.requestType === 'ADD') {
            await tx.document.update({ where: { id: detail.targetDocumentId }, data: { status: 'APPROVED' } });
          } else if (detail.requestType === 'UPDATE') {
            if (detail.changeToDocumentId) {
              await tx.document.update({ where: { id: detail.targetDocumentId }, data: { status: 'APPROVED' } });
            }
          } else if (detail.requestType === 'DELETE') {
            await tx.document.update({ where: { id: detail.targetDocumentId }, data: { status: 'DELETED' } });
          }
          await tx.requestDetail.update({ where: { id: detail.id }, data: { status: RequestStatus.APPROVED_CENTRAL, approveComment: dto.comment } });
        }

        await tx.changeRequest.update({ where: { id: requestId }, data: { status: RequestStatus.APPROVED_CENTRAL, approveComment: dto.comment } });
      } else {
        // Rejected by central: keep VERIFIED status for subcity
        await tx.changeRequest.update({ where: { id: requestId }, data: { status: RequestStatus.APPROVED_CENTRAL, approveComment: dto.comment } });
      }
      return { ok: true };
    });
  }
}
