import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { VerifyRequestDto } from './dto/verify-transfer-request.dto';
import { RequestStatus, OwnerFolderStatus, ChangingOwnerFolderType, RequestType, DocumentStatus, CategoryType } from '@prisma/client';
import { ObsService } from 'src/obs/obs.service';
import { OwnerFolderService } from 'src/owner-folder/owner-folder.service';
import { CreateTranferRequestDto } from './dto/create-transfer-request.dto';
import { UpdateTranferRequestDto } from './dto/update-transfer-request.dto';

@Injectable()
export class TransferService {
  constructor(private prisma: PrismaService,private obs: ObsService,private ownerFolderService:OwnerFolderService) {}

  async createTransferRequest(dto: CreateTranferRequestDto, userId: string, newTitleDeed?: Express.Multer.File, file?: Express.Multer.File) {
    const ownerFolder = await this.prisma.ownerFolder.findUnique({ where: { id: dto.ownerFolderId },include:{
       documentCategory:true
    } });

    if (!ownerFolder) throw new NotFoundException('Owner folder not found!');
    if (ownerFolder.status !== OwnerFolderStatus.APPROVED) throw new BadRequestException('Only approved owner folders can have change requests!');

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



    const checkNewTitleDeedEXistInOwnerFolder=await this.prisma.ownerFolder.findFirst({
      where:{
        titleDeedNum:dto.newTitleDeedNum
      }
    });

    if(checkNewTitleDeedEXistInOwnerFolder)
    {
      throw new BadRequestException('This new title deed number is already taken for other ownership!');
    }

    const checkNewTitleDeedEXistInTransfer=await this.prisma.transferRequest.findFirst({
      where:{
        newTitleDeedNum:dto.newTitleDeedNum
      }
    });

    if(checkNewTitleDeedEXistInTransfer)
    {
      throw new BadRequestException('This new title deed number is already taken for other transfer request!');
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
        'Only approved owner folders can have change requests.'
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

    // Check title deed duplication in owner folders
    const checkNewTitleDeedInOwnerFolder = await this.prisma.ownerFolder.findFirst({
      where: {
        titleDeedNum: dto.newTitleDeedNum,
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
        newTitleDeedNum: dto.newTitleDeedNum,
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

    // Upload NEW TITLE DEED (optional)
    let newTitleDeedKey = request.newTitleDeedFile;

    if (titleDeed) {
      newTitleDeedKey = `owner-folders/${request.ownerFolderId}/${Date.now()}-${titleDeed.originalname}`;
      await this.obs.uploadObject(titleDeed.buffer, newTitleDeedKey, titleDeed.mimetype);
    }

    // Final update action
    return await this.prisma.transferRequest.update({
      where: { id },
      data: {
        transferType: dto.transferType,
        transferTo: dto.transferTo,
        newTitleDeedNum: dto.newTitleDeedNum,
        newTitleDeedFile: newTitleDeedKey,
        description: dto.description,
        attachmentUrl: attachmentKey,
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

        await this.prisma.ownerFolder.create(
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

       

        return { ok: true };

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



}
