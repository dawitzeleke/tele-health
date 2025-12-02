import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { VerifyRequestDto } from './dto/verify-transfer-request.dto';
import { RequestStatus, OwnerFolderStatus, ChangingOwnerFolderType, RequestType, DocumentStatus } from '@prisma/client';
import { ObsService } from 'src/obs/obs.service';
import { OwnerFolderService } from 'src/owner-folder/owner-folder.service';
import { CreateTranferRequestDto } from './dto/create-transfer-request.dto';

@Injectable()
export class TransferService {
  constructor(private prisma: PrismaService,private obs: ObsService,private ownerFolderService:OwnerFolderService) {}

  async createTransferRequest(dto: CreateTranferRequestDto, userId: string, newTitleDeed?: Express.Multer.File, file?: Express.Multer.File) {
    const ownerFolder = await this.prisma.ownerFolder.findUnique({ where: { id: dto.ownerFolderId } });
    if (!ownerFolder) throw new NotFoundException('Owner folder not found!');
    if (ownerFolder.status !== OwnerFolderStatus.APPROVED) throw new BadRequestException('Only approved owner folders can have change requests');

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
      throw new BadRequestException('There is another change request for this owner folder!');
    }

    if(ownerFolder.ownerId == dto.transferTo)
    {
      throw new BadRequestException('You can not transfer to this owner it self!');
    }


    if(!newTitleDeed)
    {
      throw new BadRequestException('Please attach the new title deed!');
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

    let key='';

    if(file)
    {
      key = `owner-folders/${dto.ownerFolderId}/${Date.now()}-${file.originalname}`;
      await this.obs.uploadObject(file.buffer, key, file.mimetype);
    }    

  
    // Generate storage key
    const titleDeedKey = `owner-folders/${dto.ownerFolderId}/${Date.now()}-${newTitleDeed.originalname}`;

    // Upload to OBS
    await this.obs.uploadObject(newTitleDeed.buffer, titleDeedKey, newTitleDeed.mimetype);



    return await this.prisma.transferRequest.create({
      data: {
        requestedById: userId,
        ownerFolderId: dto.ownerFolderId,
        transferType:dto.transferType,
        transferTo:dto.transferTo,
        newTitleDeedNum:dto.newTitleDeedNum,
        newTitleDeedFile:titleDeedKey,
        description: dto.description,
        attachmentUrl:key==''? key:null,
      },
    });

  }

  async updateTransferRequest(id:string,dto: CreateTranferRequestDto, userId: string, file?: Express.Multer.File) {
 
    const request= await this.prisma.transferRequest.findFirst(
      {
        where:{
          id:id
        },
        include:{
          ownerFolder:true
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


    if(request.ownerFolder.ownerId == dto.transferTo)
    {
      throw new BadRequestException('You can not transfer to this owner it self!');
    }


    return await this.prisma.transferRequest.update({
      where:{
        id:id
      },
      data: {
        description: dto.description,
        attachmentUrl:key==''? key:null,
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

    return await this.prisma.transferRequest.delete({
      where:{
        id:id
      }
    });



  }

  async submitRequest(requestId: string, userId: string) {
    const request = await this.prisma.transferRequest.findUnique({ where: { id: requestId }, include: { ownerFolder: true } });
    if (!request) throw new NotFoundException('Change request not found');
    if (request.requestedById !== userId) throw new ForbiddenException('Only creator can submit request');
    if (request.status !== RequestStatus.CREATED) throw new BadRequestException('Only CREATED request can be submitted');

    // Ensure OwnerFolder has not been disabled
    if (request.ownerFolder.status === OwnerFolderStatus.DISABLED) throw new BadRequestException('Cannot submit request for disabled OwnerFolder');


 

    return this.prisma.$transaction(async (tx) => {
       

        return tx.transferRequest.update({
          where: { id: requestId },
          data: {
            status: RequestStatus.SUBMITTED,
          },
        });
      });
  }

  async verifyBySubcity(requestId: string, dto: VerifyRequestDto, userId: string) {
    const request = await this.prisma.transferRequest.findUnique({ where: { id: requestId }});
    if (!request) throw new NotFoundException('Change request not found');
    if (request.status !== RequestStatus.SUBMITTED) throw new BadRequestException('Request is not in verification state!');
    if (request.subcityAdminId !== userId) throw new ForbiddenException('You are not assigned to this task!');



    return this.prisma.$transaction(async (tx) => {
 
      await tx.requestDetail.update({ where: { id:requestId }, data: { status: RequestStatus.APPROVED_SUBCITY } });
     
      return { ok: true };

    });

  }

  async approveByCentral(requestId: string, dto: VerifyRequestDto, userId: string) {
    const request = await this.prisma.transferRequest.findUnique({ where: { id: requestId }, include: { ownerFolder: {
         include:{
           Document:true,
           rootFolders:true
         }
    } }});
    if (!request) throw new NotFoundException('Invalid change request!');
    if (request.status !== RequestStatus.APPROVED_SUBCITY) throw new BadRequestException('Request is not in approval state for central admin');
    if (request.centralAdminId !== userId) throw new ForbiddenException('You are not assigned to this approval task!');

    
   
    return this.prisma.$transaction(async (tx) => {
        
        await tx.transferRequest.update({ where: { id: requestId }, data: { status: RequestStatus.APPROVED_CENTRAL} });

        const  newOwnerFolder=await this.prisma.ownerFolder.create(
          {
            data:{
              serialNum: request.ownerFolder.serialNum,
              ownerId: request.transferTo,
              documentCategoryId: request.ownerFolder.documentCategoryId,
              woredaId: request.ownerFolder.woredaId,
              createdById: request.requestedById,
              centralAdminId: request.centralAdminId,
              subcityAdminId:request.subcityAdminId,
              status:OwnerFolderStatus.APPROVED,
              previousOwnerFolderId:request.ownerFolderId,
              titleDeedFile:request.newTitleDeedFile,
              titleDeedNum:request.newTitleDeedNum,

            }
          }
        );

        for(const doc of request.ownerFolder.Document)
        {
          if(!doc.folderId)
          {
            await this.prisma.document.create(
            {
                data:{
                  ownerFolderId:newOwnerFolder.id,
                  status:doc.status,
                  name:doc.name,
                  storageKey:doc.storageKey,
                  createdById:request.requestedById
                }
              }
            );
          }
        }

        return { ok: true };

    });
  }


}
