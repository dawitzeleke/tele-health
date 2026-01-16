import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOwnerFolderDto } from './dto/create-owner-folder.dto';
import { CreateFolderDto } from './dto/create-folder.dto';
import { CreateDocumentDto } from './dto/create-document.dto';
import { RejectDto } from './dto/reject.dto';
import { UpdateFolderDto } from './dto/update-folder.dto';
import { ObsService } from 'src/obs/obs.service';
import {
  CategoryType,
  ChangeRequest,
  DocumentStatus,
  OwnerFolderStatus,
  RequestStatus,
  TransferType,
} from '@prisma/client';
import { CommentDocumentDto } from './dto/comment-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';

@Injectable()
export class OwnerFolderService {
  constructor(
    private prisma: PrismaService,
    private obs: ObsService,
  ) {}

  // create owner folder (status = CREATED)
  async createOwnerFolder(dto: CreateOwnerFolderDto, userId: string,titleDeed?:Express.Multer.File) {

    const me=await this.prisma.user.findUnique({
      where:{
        id:userId
      }
    });

    if(!me)
    {
      throw new NotFoundException('You are not elligable user for this request!');
    }

    const owner = await this.prisma.owner.findFirst({
      where: {
        id: dto.ownerId,
      },
    });

    if (!owner) {
      throw new NotFoundException('Invalid owner selected!');
    }

    const woreda = await this.prisma.woreda.findFirst({
      where: {
        id: dto.woredaId,
      },
    });

    if (!woreda) {
      throw new NotFoundException('Invalid woreda selected!');
    }

    const category = await this.prisma.documentCategory.findFirst({
      where: {
        id: dto.documentCategoryId,
      },
    });

    if (!category) {
      throw new NotFoundException('Invalid document category selected!');
    }

    
    let titleDeedNum='';
    let storageUrl='';

    if(category.categoryType == CategoryType.LEGALIZED)
    {

      if(!dto.serialNum)
      {
        throw new BadRequestException('Serial number required!');
      }

      const duplicatedSerialNum = await this.prisma.ownerFolder.findFirst({
        where: {
          serialNum: dto.serialNum,
        },
      });

      if (duplicatedSerialNum) {
        throw new BadRequestException('Duplicated serial number!');
      }



      if(!dto.titleDeedNum || dto.titleDeedNum=='')
      {
        throw new BadRequestException('Title deed number is mandatory for legalized ownership category!');
      }

      const purpose=await this.prisma.titleDeedPurpose.findFirst({
        where:{
          id:dto.titleDeedPurposeId
        }
      });

      if(!purpose)
      {
        throw new BadRequestException('Purpose of title deed is required!');
      }

      const duplicatedTitleDeedNum = await this.prisma.ownerFolder.findFirst({
        where: {
          titleDeedNum: dto.titleDeedNum,
        },
      });

      if (duplicatedTitleDeedNum) {
        throw new BadRequestException('Duplicated title deed number!');
      }

      if(!titleDeed)
      {
        throw new BadRequestException('Title deed file is mandatory for legalized ownership category!');
      }

      if(!dto.firstPointX || !dto.firstPointY)
      {
        throw new BadRequestException('Enter X-axis and Y-axis of the first point!');
      }

      storageUrl = `owner-folders/${dto.serialNum}/${Date.now()}-${titleDeed.originalname}`;
      await this.obs.uploadObject(titleDeed.buffer, storageUrl, titleDeed.mimetype);

      titleDeedNum=dto.titleDeedNum;
    }
    else 
    {
       if(!dto.name)
       {
        throw new BadRequestException('Name required!');
       }

       const duplicatedName = await this.prisma.ownerFolder.findFirst({
          where: {
            name: dto.name,
            ownerId:dto.ownerId,
            woredaId:dto.woredaId,
            documentCategoryId:dto.documentCategoryId
          },
        });

       

      if (duplicatedName) {
        throw new BadRequestException('Duplicated name is not allowed for this owner under this woreda and document category!!');
      }

    }

    if(me.subcityId && me.subcityId != woreda.subcityId )
    {
      throw new BadRequestException('You can not create owner folder for this woreda!');
    }

    const ownerFolder = await this.prisma.ownerFolder.create({
      data: {
        serialNum: category.categoryType == CategoryType.LEGALIZED?dto.serialNum:null,
        name:  category.categoryType == CategoryType.UNLEGALIZED?dto.name:null,
        titleDeedNum: titleDeedNum==''?null:titleDeedNum,
        ownerId: dto.ownerId,
        documentCategoryId: dto.documentCategoryId,
        woredaId: dto.woredaId,
        createdById: userId,
        titleDeedFile:storageUrl==''?null:storageUrl,
        oldTitleDeedNum:category.categoryType == CategoryType.LEGALIZED?dto.oldTitleDeedNum:null,
        firstPointX:category.categoryType == CategoryType.LEGALIZED?dto.firstPointX:null,
        firstPointY:category.categoryType == CategoryType.LEGALIZED?dto.firstPointY:null,
        purposeId:category.categoryType == CategoryType.LEGALIZED?dto.titleDeedPurposeId:null
      },
    });

    return ownerFolder;
  }


  async updateOwnerFolder(id:string,dto: CreateOwnerFolderDto, userId: string,titleDeed?:Express.Multer.File) {

    const ownerFolder=await this.prisma.ownerFolder.findUnique({
      where:{
        id:id
      }
    });

    if(!ownerFolder)
    {
      throw new NotFoundException('Invalid owner folder!');
    }

    if(ownerFolder.status != OwnerFolderStatus.CREATED)
    {
      throw new NotFoundException('This owner folder is already submitted!');
    }

    if(ownerFolder.createdById != userId)
    {
      throw new NotFoundException('This owner folder is not created by you!');
    }

    const owner = await this.prisma.owner.findFirst({
      where: {
        id: dto.ownerId
      },
    });

    if (!owner) {
      throw new NotFoundException('Invalid owner selected!');
    }

    const woreda = await this.prisma.woreda.findFirst({
      where: {
        id: dto.woredaId,
      },
    });

    if (!woreda) {
      throw new NotFoundException('Invalid woreda selected!');
    }

    const category = await this.prisma.documentCategory.findFirst({
      where: {
        id: dto.documentCategoryId,
      },
    });

    if (!category) {
      throw new NotFoundException('Invalid document category selected!');
    }

    const duplicatedSerialNum = await this.prisma.ownerFolder.findFirst({
      where: {
        serialNum: dto.serialNum,
        NOT:{
          id:ownerFolder.id
        }
      }
        
    });

    if (duplicatedSerialNum) {
      throw new BadRequestException('Duplicated serial number!');
    }


    let titleDeedNum='';
    let storageUrl='';

    if(category.categoryType == CategoryType.LEGALIZED)
    {
      if(!dto.titleDeedNum)
      {
        throw new BadRequestException('Title deed number is mandatory for legalized ownership category!');
      }

      const purpose=await this.prisma.titleDeedPurpose.findFirst({
        where:{
          id:dto.titleDeedPurposeId
        }
      });
      
      if(!purpose)
      {
        throw new BadRequestException('Purpose of title deed is required!');
      }

      const duplicatedTitleDeedNum = await this.prisma.ownerFolder.findFirst({
        where: {
          titleDeedNum: dto.titleDeedNum,
          NOT:{
            id:ownerFolder.id
          }
        },
      });

      if (duplicatedTitleDeedNum) {
        throw new BadRequestException('Duplicated title deed number!');
      }

      if(!titleDeed && !ownerFolder.titleDeedFile)
      {
        throw new BadRequestException('Title deed file is mandatory for legalized ownership category!');
      }

      if(!dto.firstPointX || !dto.firstPointY)
      {
        throw new BadRequestException('Enter X-axis and Y-axis of the frist point!');
      }


      titleDeedNum=dto.titleDeedNum;
      
      if(titleDeed)
      {
        storageUrl = `owner-folders/${dto.serialNum}/${Date.now()}-${titleDeed.originalname}`;
        await this.obs.uploadObject(titleDeed.buffer, storageUrl, titleDeed.mimetype);
        if(ownerFolder.titleDeedFile)
        {
          await this.obs.deleteObject(ownerFolder.titleDeedFile);
        }
      }
    }
    else 
    {
       if(!dto.name)
       {
        throw new BadRequestException('Name required!');
       }

       const duplicatedName = await this.prisma.ownerFolder.findFirst({
          where: {
            name: dto.name,
            ownerId:dto.ownerId,
            woredaId:dto.woredaId,
            documentCategoryId:dto.documentCategoryId,
            NOT:{
              id:id
            }
          },
        });

       

      if (duplicatedName) {
        throw new BadRequestException('Duplicated name is not allowed for this owner under this woreda and document category!!');
      }

    }

     return await this.prisma.ownerFolder.update({
      where:{
        id:id
      },
      data: {
        serialNum:  category.categoryType == CategoryType.LEGALIZED?dto.serialNum:null,
        titleDeedNum: titleDeedNum==''?null:titleDeedNum,
        name:  category.categoryType == CategoryType.UNLEGALIZED?dto.name:null,
        ownerId: dto.ownerId,
        documentCategoryId: dto.documentCategoryId,
        woredaId: dto.woredaId,
        titleDeedFile:storageUrl==''?ownerFolder.titleDeedFile:storageUrl,
        oldTitleDeedNum:category.categoryType == CategoryType.LEGALIZED?dto.oldTitleDeedNum:null,
        firstPointX:category.categoryType == CategoryType.LEGALIZED?dto.firstPointX:null,
        firstPointY:category.categoryType == CategoryType.LEGALIZED?dto.firstPointY:null,
        purposeId:category.categoryType == CategoryType.LEGALIZED?dto.titleDeedPurposeId:null
      }
    });

     
  }


  async deleteOwnerFolder(ownerFolderId: string, userId: string) {
    const of = await this.prisma.ownerFolder.findUnique({
      where: { id: ownerFolderId },
      include: { Document:  true  ,rootFolders:true },
    });

    if (!of) throw new NotFoundException('Owner folder not found');
    if (of.status !== 'CREATED')
      throw new BadRequestException(
        'This owner folder is not in MODIFICATION state',
      );
    if (of.createdById !== userId)
      throw new ForbiddenException(
        'Only creator of this owner folder can delete',
    );

    

    if (of.Document.length !== 0)
      throw new BadRequestException('First delete all documents!');


    if (of.rootFolders.length !== 0)
      throw new BadRequestException('First delete all folders!');


    await this.prisma.ownerFolder.delete({
      where:{
        id:ownerFolderId
      }
    });

    if(of.titleDeedFile)
    {
      await this.obs.deleteObject(of.titleDeedFile);
    }

    return of;
     
  }

  // create subfolder inside an ownerFolder (only while ownerFolder.status === CREATED)
  async addFolder(ownerFolderId: string, dto: CreateFolderDto, userId: string) {
    const of = await this.prisma.ownerFolder.findUnique({
      where: { id: ownerFolderId },
    });

    if (!of) throw new NotFoundException('Owner folder not found');


    let currentChangeRequest: ChangeRequest | null = null;


    if(of.status === 'CREATED')
    {
      if (of.createdById != userId) {
      throw new NotFoundException('This owner folder is not created by you!');
      }
    }
    else if(of.status === 'APPROVED')
    {
        currentChangeRequest=await this.prisma.changeRequest.findFirst({
        where:{
          ownerFolderId:ownerFolderId,
          status:RequestStatus.CREATED
          
        }
       });
       if(!currentChangeRequest)
       {
        throw new NotFoundException('You can not add folder for this ownerfolder!');
       }
       if(currentChangeRequest.assignedToId !== userId)
       {
        throw new NotFoundException('You are not assigned to this change request!');
       }
    }
    else{
      throw new NotFoundException('You can not add folder for this ownerfolder!');
    }
    
  
    const duplicatedFolder = await this.prisma.folder.findFirst({
      where: {
        ownerFolderId: ownerFolderId,
        name: dto.name,
        parentId: dto.parentId || null,
      },
    });

    if (duplicatedFolder) {
      throw new NotFoundException('Duplicated folder name not allowed!');
    }

    if (dto.parentId) {
      const parent = await this.prisma.folder.findFirst({
        where: {
          id: dto.parentId,
        },
      });

      if (!parent) {
        throw new NotFoundException('Invalid parent folder ID!');
      }

      if (parent.ownerFolderId != ownerFolderId) {
        throw new BadRequestException(
          'Parent folder ID and selected owner folder is not matched each other!',
        );
      }
    }


    if(!currentChangeRequest)
    {
      return this.prisma.folder.create({
        data: {
          name: dto.name,
          ownerFolderId,
          parentId: dto.parentId || null,
          createdById: userId,
        },
      });
    }
    else 
    {
      return this.prisma.folder.create({
        data: {
          name: dto.name,
          ownerFolderId,
          parentId: dto.parentId || null,
          createdById: userId,
          changeRequestId:currentChangeRequest.id
        },
      });
    }
    


  }

  async updateFolder(folderId: string, dto: UpdateFolderDto, userId: string) {
    const folder = await this.prisma.folder.findFirst({
      where: {
        id: folderId,
      },
      include: {
        ownerFolder: true,
      },
    });

    if (!folder) {
      throw new NotFoundException('Invalid folder ID!');
    }


    if (folder.status != DocumentStatus.CREATED) {
      throw new NotFoundException('This folder is not in created status!');
    }
    

    const of = await this.prisma.ownerFolder.findUnique({
      where: { id: folder.ownerFolderId },
    });

    if (!of) throw new NotFoundException('Owner folder not found');


    let currentChangeRequest: ChangeRequest | null = null;


    if(of.status === 'CREATED')
    {
      if (of.createdById != userId) {
        throw new NotFoundException('This owner folder is not created by you!');
      }
    }
    else if(of.status === 'APPROVED')
    {
        currentChangeRequest=await this.prisma.changeRequest.findFirst({
        where:{
          ownerFolderId:folder.ownerFolderId,
          status:RequestStatus.CREATED
          
        }
       });
       if(!currentChangeRequest)
       {
        throw new NotFoundException('You can not add folder for this ownerfolder!');
       }
       if(currentChangeRequest.assignedToId !== userId)
       {
        throw new NotFoundException('You are not assigned to this change request!');
       }

       if(currentChangeRequest.id != folder.changeRequestId)
       {
        throw new NotFoundException('Invalid folder to update!');
       }
    }
    else
    {
      throw new NotFoundException('You can not add folder for this ownerfolder!');
    }




    const duplicatedFolder = await this.prisma.folder.findFirst({
      where: {
        ownerFolderId: folder.ownerFolderId,
        name: dto.name,
        parentId: folder.parentId,
        NOT: {
          id: folderId,
        },
      },
    });

    if (duplicatedFolder) {
      throw new NotFoundException('Duplicated folder name not allowed!');
    }

    return await this.prisma.folder.update({
      where: { id: folderId },
      data: {
        name: dto.name,
      },
    });
  }

  async deleteFolder(folderId: string, userId: string) {
    const folder = await this.prisma.folder.findFirst({
      where: {
        id: folderId,
      },
      include: {
        children: true,
        documents: true,
      },
    });

    if (!folder) {
      throw new NotFoundException('Invalid folder ID!');
    }

    if (folder.children.length > 0 || folder.documents.length > 0) {
      throw new BadRequestException(
        'First delete all subfolders and documents!',
      );
    }

    const of = await this.prisma.ownerFolder.findUnique({
      where: { id: folder.ownerFolderId },
    });

    if (!of) throw new NotFoundException('Owner folder not found');


    let currentChangeRequest: ChangeRequest | null = null;


    if(of.status === 'CREATED')
    {
      if (of.createdById != userId) {
        throw new NotFoundException('This owner folder is not created by you!');
      }
    }
    else if(of.status === 'APPROVED')
    {
        currentChangeRequest=await this.prisma.changeRequest.findFirst({
        where:{
          ownerFolderId:folder.ownerFolderId,
          status:RequestStatus.CREATED
          
        }
       });
       if(!currentChangeRequest)
       {
        throw new NotFoundException('You can not delete folder for this ownerfolder!');
       }
       if(currentChangeRequest.assignedToId !== userId)
       {
        throw new NotFoundException('You are not assigned to this change request!');
       }

       if(currentChangeRequest.id != folder.changeRequestId)
       {
        throw new NotFoundException('Invalid folder to delete!');
       }
    }
    else
    {
      throw new NotFoundException('You can not delete this folder!');
    }


    return await this.prisma.folder.delete({
      where: { id: folderId },
    });
  }

  // submit the owner folder (must have at least one document version)
  async submitOwnerFolder(ownerFolderId: string, userId: string) {
    const of = await this.prisma.ownerFolder.findUnique({
      where: { id: ownerFolderId },
      include: { Document: true },
    });

    if (!of) throw new NotFoundException('Owner folder not found');
    if (of.status !== 'CREATED')
      throw new BadRequestException(
        'This owner folder is not in MODIFICATION state',
      );
    if (of.createdById !== userId)
      throw new ForbiddenException(
        'Only creator of this owner folder can submit',
      );

    // check at least one document version exists
    const documentCount = await this.prisma.document.count({
      where: { ownerFolderId: ownerFolderId },
    });

    if (documentCount === 0)
      throw new BadRequestException('Add at least one file before submitting');

    const emptyFolder = await this.prisma.folder.findFirst({
      where: {
        ownerFolderId,
        documents: { none: {} }, // <-- folder with zero documents
      },
    });

    if (emptyFolder) {
      throw new NotFoundException(
        'First remove empty folders or add file inside it!',
      );
    }
    return this.prisma.$transaction(async (tx) => {
      // Update all documents
      await tx.actions.create({
          data: { 
            action: 'SUBMITTED',
            modelName:'ChangeRequest',
            rowId:ownerFolderId,
            createdById:userId
          }
        });

      await tx.document.updateMany({
        where: { ownerFolderId },
        data: { status: DocumentStatus.SUBMITTED },
      });

      // Update all folders
      await tx.folder.updateMany({
        where: { ownerFolderId },
        data: { status: DocumentStatus.SUBMITTED },
      });

      // Update ownerFolder
      return tx.ownerFolder.update({
        where: { id: ownerFolderId },
        data: {
          status: DocumentStatus.SUBMITTED,
        },
      });
    });
  }

  async reviewVerifySubcity(ownerFolderId: string, userId: string) {
    const of = await this.prisma.ownerFolder.findUnique({
      where: { id: ownerFolderId },
      include: {
        woreda: true,
      },
    });
    if (!of)
      throw new NotFoundException(
        `Owner folder with ID of ${ownerFolderId} not found`,
      );
    if (of.subcityAdminId) {
      throw new NotFoundException(
        'This owner folder verification is assigned to other person!',
      );
    }

    const me = await this.prisma.user.findFirst({
      where: {
        id: userId,
      },
    });

    if (!me) {
      throw new NotFoundException('You are invalid person for this system!');
    }

    if (me.subcityId != of.woreda.subcityId) {
      throw new NotFoundException(
        'This owner folder is not belongs to your subcity!',
      );
    }

    return await this.prisma.ownerFolder.update({
      where: { id: ownerFolderId },
      data: {
        subcityAdminId: userId,
      },
    });
  }

  // subcity verification: verify each file (set documentVersion.status = VERIFIED)
  async verifyBySubcity(ownerFolderId: string, userId: string) {
    const of = await this.prisma.ownerFolder.findUnique({
      where: { id: ownerFolderId },
    });
    if (!of) throw new NotFoundException('OwnerFolder not found');
    if (of.status !== 'SUBMITTED')
      throw new BadRequestException('Owner folder not in SUBMITTED state');
    if (of.subcityAdminId !== userId)
      throw new ForbiddenException(
        'You are not assigned to this owner folder for verification!',
      );

    const unVerifiedDocument = await this.prisma.document.findFirst({
      where: {
        status: DocumentStatus.SUBMITTED,
        ownerFolderId: ownerFolderId,
      },
    });

    if (unVerifiedDocument) {
      throw new NotFoundException(
        'There is some document which is not verified yet!',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.folder.updateMany({
        where: { ownerFolderId: ownerFolderId },
        data: { status: 'VERIFIED' },
      });
      await tx.actions.create({
        data: { 
          action: 'VERIFIED BY SUBCITY',
          modelName:'OwnerFolder',
          rowId:ownerFolderId,
          createdById:userId
        }
      });
      return await tx.ownerFolder.update({
        where: { id: ownerFolderId },
        data: { status: 'VERIFIED' },
      });

    });
  }

  async rejectOwnerShipBySubcity(
    ownerFolderId: string,
    dto: RejectDto,
    userId: string,
  ) {
    const of = await this.prisma.ownerFolder.findUnique({
      where: { id: ownerFolderId },
    });
    if (!of) throw new NotFoundException('OwnerFolder not found');


    

    if (of.status !== 'SUBMITTED')
      throw new BadRequestException('Owner folder not in SUBMITTED state');
    if (of.subcityAdminId !== userId)
      throw new ForbiddenException(
        'You are not assigned to this owner folder for verification!',
      );

    return this.prisma.$transaction(async (tx) => {

      await tx.actions.create({
        data: { 
          action: 'REJECTED BY SUBCITY',
          comment:dto.comment,
          modelName:'OwnerFolder',
          rowId:ownerFolderId,
          createdById:userId
        }
      });

      await tx.folder.updateMany({
        where: { ownerFolderId: ownerFolderId },
        data: { status: 'CREATED' },
      });


      
      await tx.document.updateMany({
        where: { ownerFolderId: ownerFolderId,status:DocumentStatus.SUBMITTED },
        data: { status: 'CREATED' },
      });

      return await tx.ownerFolder.update({
        where: { id: ownerFolderId },
        data: { status: 'CREATED', VerificationComment: dto.comment },
      });

    });
  }

  async verifyDocument(docId: string, userId: string) {
    const verifyingDoc = await this.prisma.document.findFirst({
      where: {
        id: docId,
      },
      include: {
        ownerFolder: true,
      },
    });

    if (!verifyingDoc) {
      throw new NotFoundException('Invalid document to verify!');
    }




    let currentChangeRequest: ChangeRequest | null = null;


    if(verifyingDoc.ownerFolder.status !== 'APPROVED')
    {
      if (verifyingDoc.ownerFolder.subcityAdminId != userId) {
        throw new NotFoundException(
          'You are not assigned to the verification of this owner folder!',
        );
      }

      if (verifyingDoc.ownerFolder.status != OwnerFolderStatus.SUBMITTED) {
        throw new NotFoundException(
          'Status of this owner folder is not under review!',
        );
      }
    }
    else
    {
        currentChangeRequest=await this.prisma.changeRequest.findFirst({
          where:{
            ownerFolderId:verifyingDoc.ownerFolderId,
            status:RequestStatus.SUBMITTED
            
          }
        });
       if(!currentChangeRequest)
       {
        throw new NotFoundException('You can not verify document for this change request!');
       }
       if(currentChangeRequest.subcityAdminId !== userId)
       {
        throw new NotFoundException('You are not assigned to verify document for this change request!');
       }

    
    }
    
    


    await this.prisma.actions.create({
        data: { 
          action: 'VERIFIED BY SUBCITY',
          modelName:'Document',
          rowId:docId,
          createdById:userId
        }
      });

    return await this.prisma.document.update({
      where: { id: docId },
      data: {
        status: DocumentStatus.VERIFIED,
      },
    });
  }

  async VerificationCommentDocument(
    docId: string,
    dto: CommentDocumentDto,
    userId: string,
  ) {
    const commentingDoc = await this.prisma.document.findFirst({
      where: {
        id: docId,
      },
      include: {
        ownerFolder: true,
      },
    });

    if (!commentingDoc) {
      throw new NotFoundException('Invalid document to verify!');
    }


    const of = await this.prisma.ownerFolder.findUnique({
      where: { id: commentingDoc.ownerFolderId },
    });
    if (!of) throw new NotFoundException('Owner folder not found!');


     let currentChangeRequest: ChangeRequest | null = null;


    if(of.status === 'SUBMITTED')
    {
      if (of.subcityAdminId != userId) {
        throw new NotFoundException('This owner folder is not assigned to you!');
      }
    }
    else if(of.status === 'APPROVED')
    {
        currentChangeRequest=await this.prisma.changeRequest.findFirst({
        where:{
          ownerFolderId:of.id,
            status:RequestStatus.SUBMITTED
          
        }
       });
       if(!currentChangeRequest)
       {
        throw new NotFoundException('You can not comment document for this change request!');
       }
       if(currentChangeRequest.subcityAdminId !== userId)
       {
        throw new NotFoundException('You are not assigned to this change request!');
       }

       if(currentChangeRequest.id != commentingDoc.changeRequestId)
       {
        throw new NotFoundException('Invalid document to comment!');
       }
    }
    else
    {
      throw new NotFoundException('You can not comment this document!');
    }

     await this.prisma.actions.create({
        data: { 
          action: 'COMMENTED BY SUBCITY',
          modelName:'Document',
          rowId:docId,
          createdById:userId,
          comment:dto.comment
        }
      });


    return await this.prisma.document.update({
      where: { id: docId },
      data: {
        VerificationComment: dto.comment,
      },
    });
  }

  async reviewOwneshipApproval(ownerFolderId: string, userId: string) {
    const of = await this.prisma.ownerFolder.findUnique({
      where: { id: ownerFolderId },
      include: {
        woreda: true,
      },
    });

    if (!of)
      throw new NotFoundException(
        `Owner folder with ID of ${ownerFolderId} not found`,
      );

    if (of.centralAdminId) {
      throw new NotFoundException(
        'This owner folder approval is assigned to other person!',
      );
    }

    return await this.prisma.ownerFolder.update({
      where: { id: ownerFolderId },
      data: {
        centralAdminId: userId,
      },
    });
  }

  async approveDocument(docId: string, userId: string) {
    const approvingDoc = await this.prisma.document.findFirst({
      where: {
        id: docId,
      },
      include: {
        ownerFolder: true,
      },
    });

    if (!approvingDoc) {
      throw new NotFoundException('Invalid document to approve!');
    }



    
    let currentChangeRequest: ChangeRequest | null = null;


    if(approvingDoc.ownerFolder.status !== 'APPROVED')
    {
      if (approvingDoc.ownerFolder.centralAdminId != userId) {
        throw new NotFoundException(
          'You are not assigned to the approval of this owner folder!',
        );
      }

      if (approvingDoc.ownerFolder.status != OwnerFolderStatus.VERIFIED) {
        throw new NotFoundException(
          'Status of this owner folder is not under approval!',
        );
      }

    }
    else
    {
        currentChangeRequest=await this.prisma.changeRequest.findFirst({
          where:{
            ownerFolderId:approvingDoc.ownerFolderId,
            status:RequestStatus.APPROVED_SUBCITY
            
          }
        });
       if(!currentChangeRequest)
       {
        throw new NotFoundException('You can not approve document for this change request!');
       }
       if(currentChangeRequest.centralAdminId !== userId)
       {
        throw new NotFoundException('You are not assigned to approve document for this change request!');
       }

    
    }

    
    await this.prisma.actions.create({
        data: { 
          action: 'APPROVED BY CENTRAL',
          modelName:'Document',
          rowId:docId,
          createdById:userId
        }
      });

    return await this.prisma.document.update({
      where: { id: docId },
      data: {
        status: DocumentStatus.APPROVED,
      },
    });
  }

  async ApprovalCommentDocument(
    docId: string,
    dto: CommentDocumentDto,
    userId: string,
  ) {
    const commentingDoc = await this.prisma.document.findFirst({
      where: {
        id: docId,
      },
      include: {
        ownerFolder: true,
      },
    });

    if (!commentingDoc) {
      throw new NotFoundException('Invalid document to verify!');
    }

    const of = await this.prisma.ownerFolder.findUnique({
      where: { id: commentingDoc.ownerFolderId },
    });
    if (!of) throw new NotFoundException('Owner folder not found!');


     let currentChangeRequest: ChangeRequest | null = null;


    if(of.status === 'VERIFIED')
    {
      if (of.centralAdminId != userId) {
        throw new NotFoundException('This owner folder is not assigned to you!');
      }
    }
    else if(of.status === 'APPROVED')
    {
        currentChangeRequest=await this.prisma.changeRequest.findFirst({
        where:{
          ownerFolderId:of.id,
          status:RequestStatus.APPROVED_SUBCITY
          
        }
       });
       if(!currentChangeRequest)
       {
        throw new NotFoundException('You can not comment document for this ownerfolder!');
       }
       if(currentChangeRequest.centralAdminId !== userId)
       {
        throw new NotFoundException('You are not assigned to this change request!');
       }

       if(currentChangeRequest.id != commentingDoc.changeRequestId)
       {
        throw new NotFoundException('Invalid document to comment!');
       }
    }
    else
    {
      throw new NotFoundException('You can not comment this document!');
    }




    

    await this.prisma.actions.create({
        data: { 
          action: 'COMMENTED BY CENTRAL',
          modelName:'Document',
          rowId:docId,
          comment:dto.comment,
          createdById:userId
        }
      });

    return await this.prisma.document.update({
      where: { id: docId },
      data: {
        ApprovalComment: dto.comment,
      },
    });
  }

  async approveByCentral(ownerFolderId: string, userId: string) {
    const of = await this.prisma.ownerFolder.findUnique({
      where: { id: ownerFolderId },
    });
    if (!of) throw new NotFoundException('OwnerFolder not found');



    if (of.status !== 'VERIFIED')
      throw new BadRequestException('Owner folder not in VERIFIED state');
    if (of.centralAdminId !== userId)
      throw new ForbiddenException('Not assigned central admin');

    
    return this.prisma.$transaction(async (tx) => {

      await tx.document.updateMany({
        where: {
          NOT:{status: DocumentStatus.APPROVED},
          ownerFolderId: ownerFolderId,
        },
        data:{
          status: DocumentStatus.APPROVED
        }
      });

      await tx.actions.create({
        data: { 
          action: 'APPROVED BY CENTRAL',
          modelName:'OwnerFolder',
          rowId:ownerFolderId,
          createdById:userId
        }
      });

      await tx.folder.updateMany({
        where: { ownerFolderId: ownerFolderId },
        data: { status: 'APPROVED' },
      });
     

      return await tx.ownerFolder.update({
        where: { id: ownerFolderId },
        data: { status: 'APPROVED' ,refNo:await  this.getOwnerFoldeUniqueRefrenceNumber()},
        
      });
    });
  }


  async getOwnerFoldeUniqueRefrenceNumber(): Promise<string> {
    const year = new Date().getFullYear().toString().slice(-2);

    let refNo: string;

    while (true) {
      // generate random 8-digit number (10000000 - 99999999)
      const randomNum = Math.floor(10000000 + Math.random() * 90000000);

      refNo = `DAMS/${randomNum}/${year}`;

      // check if already exists
      const exists = await this.prisma.ownerFolder.findFirst({
        where: { refNo },
        select: { id: true },
      });

      if (!exists) {
        // unique found
        break;
      }
    }

    return refNo;
  }


  async rejectOwnerShipByCentral(
    ownerFolderId: string,
    dto: RejectDto,
    userId: string,
  ) {
    const of = await this.prisma.ownerFolder.findUnique({
      where: { id: ownerFolderId },
    });
    if (!of) throw new NotFoundException('OwnerFolder not found');
    if (of.status !== 'VERIFIED')
      throw new BadRequestException('Owner folder not in VERIFIED state');
    if (of.centralAdminId !== userId)
      throw new ForbiddenException(
        'You are not assigned to this owner folder for approval!',
      );

    return this.prisma.$transaction(async (tx) => {
      await tx.folder.updateMany({
        where: { ownerFolderId: ownerFolderId },
        data: { status: 'SUBMITTED' },
      });

      await tx.document.updateMany({
        where: { ownerFolderId: ownerFolderId,status:DocumentStatus.VERIFIED},
        data: { status: 'SUBMITTED' },
      });

      
      await tx.actions.create({
        data: { 
          action: 'REJECTED BY CENTRAL',
          modelName:'OwnerFolder',
          rowId:ownerFolderId,
          comment:dto.comment,
          createdById:userId
        }
      });

      return await tx.ownerFolder.update({
        where: { id: ownerFolderId },
        data: { status: 'SUBMITTED', ApprovalComment: dto.comment },
      });

    });
  }

  async findVisible(
    user: { id: string; permissions: string[]; subcity_id?: string },
    query?: { page?: number; limit?: number; search?: string },
  ) {
    const thisUser = await this.prisma.user.findUnique({
      where: { id: user.id },
    });

    if (!thisUser) throw new BadRequestException('Invalid attempt!');

    const page = query?.page ?? 1;
    const limit = query?.limit ?? 20;
    const skip = (page - 1) * limit;

    const canViewAll = false;
    const canVerify = user.permissions?.includes('verify-owner-folder') || false;
    const canApprove = user.permissions?.includes('approve-owner-folder') || false;

    let where: any = { isDeleted: false };

    // --------------------------------------
    // Restrict to user's subcity if available
    // --------------------------------------
    if (thisUser.subcityId) {
      where.woreda = { subcityId: thisUser.subcityId };
    }

    // --------------------------------------
    // SEARCH FILTER
    // --------------------------------------
    if (query?.search && query.search.trim() !== '') {
      const term = query.search.trim();

      const validCategoryTypes = ['LEGALIZED', 'UNLEGALIZED'];
      const validStatuses = [
        'CREATED',
        'SUBMITTED',
        'VERIFIED',
        'APPROVED',
        'DELETED',
        'DISABLED',
        'REJECTED_BY_SUBCITY_ADMIN',
        'REJECTED_BY_CENTRAL_ADMIN',
        'APPROVED_SUBCITY',
        'APPROVED_CENTRAL',
        'FREEZED'
      ];

      const searchConditions: any[] = [
        { owner: { name: { contains: term, mode: 'insensitive' } } },
        { serialNum: { contains: term, mode: 'insensitive' } },
        { titleDeedNum: { contains: term, mode: 'insensitive' } },
        { name: { contains: term, mode: 'insensitive' } },
        { woreda: { name: { contains: term, mode: 'insensitive' } } },
        { woreda: { subcity: { name: { contains: term, mode: 'insensitive' } } } },
        { documentCategory: { name: { contains: term, mode: 'insensitive' } } },
      ];

      // Only search by enum if valid
      if (validCategoryTypes.includes(term.toUpperCase())) {
        searchConditions.push({
          documentCategory: { categoryType: term.toUpperCase() as any },
        });
      }

      if (validStatuses.includes(term.toUpperCase())) {
        searchConditions.push({ status: term.toUpperCase() as any });
      }

      where.AND = [{ OR: searchConditions }];
    }

    // --------------------------------------
    // If user can view all → return all
    // --------------------------------------
    if (canViewAll) {
      return this.fetchResult(where, skip, limit, page);
    }

    // --------------------------------------
    // DEFAULT visibility rules
    // --------------------------------------
    where.OR = [
      { createdById: user.id },
      { subcityAdminId: user.id },
      { centralAdminId: user.id },
    ];

    // Subcity Admin can VERIFY
    if (canVerify) {
      where.OR.push({ AND: [{ subcityAdminId: null }, { status: 'SUBMITTED' }] });
    }

    // Central Admin can APPROVE
    if (canApprove) {
      where.OR.push({ AND: [{ centralAdminId: null }, { status: 'VERIFIED' }] });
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
      this.prisma.ownerFolder.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          owner: true,
          documentCategory: true,
          woreda: { include: { subcity: true } },
        },
      }),
      this.prisma.ownerFolder.count({ where }),
    ]);

    const flatItems = items.map((item) => ({
      ownerFolderId: item.id,
      serialNum: item.serialNum,
      titleDeedNum: item.titleDeedNum,
      name:item.name,
      refrenceNum: item.refNo,
      ownerId: item.ownerId,
      ownerName: item.owner?.name ?? null,

      woredaId: item.woredaId,
      subcityId: item.woreda.subcityId,
      woredaName: item.woreda?.name ?? null,
      subcityName: item.woreda?.subcity?.name ?? null,

      categoryId: item.documentCategoryId,
      documentCategoryName: item.documentCategory?.name ?? null,
      documentCategoryType: item.documentCategory?.categoryType ?? null,

      status: item.status,
      subcityAdminId: item.subcityAdminId,
      centralAdminId: item.centralAdminId,
      createdAt:item.createdAt
    }));

    return {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      items: flatItems,
    };
  }

  async findOneVisible(
    ownerFolderId: string,
    user: { id: string; permissions: string[]; subcity_id?: string },
  ) {

    
    const of = await this.prisma.ownerFolder.findUnique({
      where: { id: ownerFolderId },
      include: {
        Document: true ,
        woreda: true,
        documentCategory: true,
      },
    });

    if (!of) throw new NotFoundException('OwnerFolder not found');


    const currentChangeRequest=await this.prisma.changeRequest.findFirst({
        where:{
          ownerFolderId:ownerFolderId,
          NOT:{
            status:RequestStatus.APPROVED_CENTRAL
          }
        },
        include:{
          documents:true,
          folders:true
        }
    });


    let action: string | null = null;
    let changeRequestId: string | null = null;

    if (currentChangeRequest) {
      if (
        currentChangeRequest.status === RequestStatus.CREATED &&
        currentChangeRequest.requestedById === user.id
      ) {

          action = 'MANAGE';
        
      } 
      else if (
        currentChangeRequest.status === RequestStatus.CREATED &&
        currentChangeRequest.assignedToId === user.id
      ) {
        action = 'SUBMIT';
      } 
      else if (
        currentChangeRequest.status === RequestStatus.SUBMITTED &&
        currentChangeRequest.subcityAdminId === user.id
      ) {
        action = 'VERIFY';
      } 
      else if (
        currentChangeRequest.status === RequestStatus.APPROVED_SUBCITY &&
        currentChangeRequest.centralAdminId === user.id
      ) {
        action = 'APPROVE';
      }

      if (action) {
        changeRequestId = currentChangeRequest.id;
      }
    } 
    else if (user.permissions.includes('create-change-request') && of.status==OwnerFolderStatus.APPROVED) {
      action = 'CREATE';
    }

    return {
      ...of,
      action,
      changeRequestId,
    };

  }

  async addDocument(
    dto: CreateDocumentDto,
    userId: string,
    file: Express.Multer.File,
  ) {
    const of = await this.prisma.ownerFolder.findUnique({
      where: { id: dto.ownerFolderId },
    });
    if (!of) throw new NotFoundException('Owner folder not found!');
    

    if(dto.folderId)
    {
      const folder=await this.prisma.folder.findFirst({
        where:{
          id:dto.folderId
        }
      });

      if(!folder)
      {
        throw new NotFoundException('Invalid folder Id!');
      }
    }

    let currentChangeRequest: ChangeRequest | null = null;


    if(of.status === 'CREATED')
    {
      if (of.createdById != userId) {
      throw new NotFoundException('This owner folder is not created by you!');
      }
    }
    else if(of.status === 'APPROVED')
    {
        currentChangeRequest=await this.prisma.changeRequest.findFirst({
        where:{
          ownerFolderId:dto.ownerFolderId,
          status:RequestStatus.CREATED
          
        }
       });
       if(!currentChangeRequest)
       {
        throw new NotFoundException('You can not add document for this ownerfolder!');
       }
       if(currentChangeRequest.assignedToId !== userId)
       {
        throw new NotFoundException('You are not assigned to this change request!');
       }
    }
    else{
      throw new NotFoundException('You can not add document for this ownerfolder!');
    }

    if (!file) {
      throw new BadRequestException('File required!');
    }

    const duplicatedFile = await this.prisma.document.findFirst({
      where: {
        name: dto.name,
        ownerFolderId: dto.ownerFolderId,
        folderId: dto.folderId || null,
      },
    });

    if (duplicatedFile) {
      throw new BadRequestException('Duplicated file name!');
    }
    // Generate storage key
    const key = `owner-folders/${dto.ownerFolderId}/${Date.now()}-${file.originalname}`;

    // Upload to OBS
    await this.obs.uploadObject(file.buffer, key, file.mimetype);

    if(!currentChangeRequest)
    {
      return this.prisma.document.create({
        data: {
          name: dto.name,
          ownerFolderId: dto.ownerFolderId,
          folderId: dto.folderId || null,
          createdById: userId,
          storageKey: key, // <— save in DB
        },
      });
    }
    else 
    {
      return this.prisma.document.create({
        data: {
          name: dto.name,
          ownerFolderId: dto.ownerFolderId,
          folderId: dto.folderId || null,
          createdById: userId,
          storageKey: key, // <— save in DB
          changeRequestId:currentChangeRequest.id
        },
      });
    }
  }


  async updateDocument(docId: string, dto: UpdateDocumentDto, userId: string) {
    const document = await this.prisma.document.findFirst({
      where: {
        id: docId,
      },
      include: {
        ownerFolder: true,
      },
    });

    if (!document) {
      throw new NotFoundException('Invalid document ID!');
    }

    if (document.status != DocumentStatus.CREATED) {
      throw new NotFoundException('You can not update submitted document name!');
    }


    let currentChangeRequest: ChangeRequest | null = null;


    if(document.ownerFolder.status === 'CREATED')
    {
      if (document.ownerFolder.createdById != userId) {
      throw new NotFoundException('This owner folder is not created by you!');
      }
    }
    else if(document.ownerFolder.status === 'APPROVED')
    {
        currentChangeRequest=await this.prisma.changeRequest.findFirst({
        where:{
          ownerFolderId:document.ownerFolderId,
          status:RequestStatus.CREATED
          
        }
       });
       if(!currentChangeRequest)
       {
        throw new NotFoundException('You can not update document for this ownerfolder!');
       }
       if(currentChangeRequest.assignedToId !== userId)
       {
        throw new NotFoundException('You are not assigned to this change request!');
       }
    }
    else{
      throw new NotFoundException('You can not update document for this ownerfolder!');
    }


    const duplicatedDocument = await this.prisma.document.findFirst({
      where: {
        ownerFolderId: document.ownerFolderId,
        name: dto.name,
        folderId: document.folderId,
        NOT: {
          id: docId,
        },
      },
    });

    if (duplicatedDocument) {
      throw new NotFoundException('Duplicated document name not allowed!');
    }

    return await this.prisma.document.update({
      where: { id: docId },
      data: {
        name: dto.name,
      },
    });
  }

  async getDocumentUrl(documentId: string,userId:string) {
    const doc = await this.prisma.document.findUnique({
      where: { id: documentId },
    });
    if (!doc) throw new NotFoundException('Document not found');

    const url = await this.obs.getObjectUrl(doc.storageKey);
    
    const viewer=await this.prisma.user.findFirst({
      where:{
        id:userId
      }
    });

    if(!viewer)
    {
      throw new NotFoundException('You can not view this file!'); 
    }

    await this.prisma.viewDocumentLog.create({
      data: {
        viewerName: viewer.name,
        viewerId: userId || null,
        viewedById:userId?userId:null,
        DocumentId: doc.id,
      }
    });
    
    return await this.obs.getObjectUrl(doc.storageKey);
  }

  async getTitleDeedDocumentUrl(ownerFolderId: string) {
    const ownerFolder = await this.prisma.ownerFolder.findUnique({
      where: { id: ownerFolderId },
    });
    if (!ownerFolder) throw new NotFoundException(' This owner folder is not found');

    if(!ownerFolder.titleDeedFile)
    {
      throw new NotFoundException(' This owner folder is not found');
    }
    return this.obs.getObjectUrl(ownerFolder.titleDeedFile);
  }

  async deleteDocument(documentId: string,userId:string) {
    const doc = await this.prisma.document.findUnique({
      where: { id: documentId },
      include:{
        ownerFolder:true
      }
    });
    if (!doc) throw new NotFoundException('Document not found');

    if(doc.ownerFolder.status != 'CREATED')
    {
      throw new NotFoundException('You can not delete!');
    }

    let currentChangeRequest: ChangeRequest | null = null;


    if(doc.ownerFolder.status === 'CREATED')
    {
      if (doc.ownerFolder.createdById != userId) {
      throw new NotFoundException('This owner folder is not created by you!');
      }
    }
    else if(doc.ownerFolder.status === 'APPROVED')
    {
        currentChangeRequest=await this.prisma.changeRequest.findFirst({
        where:{
          ownerFolderId:doc.ownerFolderId,
          status:RequestStatus.CREATED
          
        }
       });
       if(!currentChangeRequest)
       {
        throw new NotFoundException('You can not delete document for this ownerfolder!');
       }
       if(currentChangeRequest.assignedToId !== userId)
       {
        throw new NotFoundException('You are not assigned to this change request!');
       }
    }
    else{
      throw new NotFoundException('You can not delete document for this ownerfolder!');
    }


    await this.obs.deleteObject(doc.storageKey);

    return this.prisma.document.delete({ where: { id: documentId } });
  }

    // Service
  async getWoredaCategoryOwners(params: {
    woredaId: string;
    categoryId: string;
    page: number;
    limit: number;
    search?: string;
  }) {
    const { woredaId, categoryId, page, limit, search } = params;

    const skip = (page - 1) * limit;

    // Search conditions (Prisma safe)
    const searchCondition = search
      ? {
          OR: [
            {
              name: {
                contains: search,
                mode: 'insensitive' as const,
              },
            },
            {
              ownerIdNumber: {
                contains: search,
                mode: 'insensitive' as const,
              },
            },
          ],
        }
      : {};

    const where: any = {
      AND: [
        {
          ownerFolders: {
            some: {
              woredaId,
              documentCategoryId: categoryId,
            },
          },
        },
        searchCondition,
      ],
    };

    const [items, total] = await Promise.all([
      this.prisma.owner.findMany({
        where,
        orderBy: { name: 'asc' },
        skip,
        take: limit,
      }),

      this.prisma.owner.count({ where }),
    ]);

    return {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      items,
    };
  }

  async getWoredaCategoryOwnerships(
    params: { woredaId: string; categoryId: string; ownerId: string },
    userId: string,
    permissions:string[]
  ) {

    const thisUser=await this.prisma.user.findUnique({
      where:{
        id:userId
      }
    });

    if(!thisUser)
    {
       throw new BadRequestException("Invalid attempt!");
    }

    const { woredaId, categoryId, ownerId } = params;

    // --------------------------------------
    // Fetch user
    // --------------------------------------
    const user = await this.prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) throw new NotFoundException('Invalid request!');

    // --------------------------------------
    // Fetch woreda
    // --------------------------------------
    const woreda = await this.prisma.woreda.findUnique({
      where: { id: woredaId },
    });

    if (!woreda) throw new NotFoundException('Invalid request!');

    // --------------------------------------
    // Ensure subcity match
    // --------------------------------------
    if (user.subcityId && woreda.subcityId !== user.subcityId) {
      throw new NotFoundException('Invalid request!');
    }

    // --------------------------------------
    // Permissions
    // --------------------------------------
    //const canViewAll = permissions?.includes('view-all-owner-folder') || false;
    const canViewAll=false;
    const canVerify  = permissions?.includes('verify-owner-folder') || false;
    const canApprove = permissions?.includes('approve-owner-folder') || false;

    // --------------------------------------
    // Base filter
    // --------------------------------------
    let where: any = {
      isDeleted: false,
      woredaId,
      documentCategoryId: categoryId,
      ownerId,
      NOT:{
        status: OwnerFolderStatus.DISABLED 
      }
    };

    // --------------------------------------
    // Always filter by user's subcity if exists
    // --------------------------------------
    if (thisUser.subcityId) {
      where.woreda = { subcityId: thisUser.subcityId };
    }

    // --------------------------------------
    // If user can view all → return all matching above filters
    // --------------------------------------
    let results:any;

    if (canViewAll) {
        results= await this.prisma.ownerFolder.findMany({ where ,include:{owner:true,previousOwnerFolder:{include:{owner:true}}}});
       
    }
    else{

      // --------------------------------------
      // Default visibility
      // --------------------------------------
      where.OR = [
        { createdById: user.id },
        { subcityAdminId: user.id },
        { centralAdminId: user.id },
        { status: OwnerFolderStatus.APPROVED },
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
            { status: 'VERIFIED' },
          ],
        });
      }

      // --------------------------------------
      // Fetch filtered results
      // --------------------------------------
      results = await this.prisma.ownerFolder.findMany({ where,include:{owner:true,previousOwnerFolder:{include:{owner:true}},documentCategory:true} });
    }

    // --------------------------------------
    // Map statuses (rejections)
    // --------------------------------------

// fetch all actions for the returned folders in ONE query
  const actions = await this.prisma.actions.findMany({
    where: {
      modelName: "OwnerFolder",
      rowId: { in: results.map(x => x.id) }
    },
    include:{
      createdBy:true
    }
  });

  // group actions by rowId
  const groupedActions = results.reduce((acc, folder) => {
    acc[folder.id] = [];
    return acc;
  }, {});

  for (const act of actions) {
    groupedActions[act.rowId].push(act);
  }

  

  const transferResults = await Promise.all(
      results.map(async (item) => {
        // Get transferredAt safely
        

        // Compute permissions
        let status = item.status;
        const canSubmit  = status === 'CREATED'   && item.requestedById === userId;
        const canVerify  = status === 'SUBMITTED' && item.subcityAdminId === userId;
        const canApprove = status === 'VERIFIED'  && item.centralAdminId === userId;

        if (item.status === 'CREATED' && item.VerificationComment != null) {
          status = OwnerFolderStatus.REJECTED_BY_SUBCITY_ADMIN;
        }

        if (item.status === 'SUBMITTED' && item.ApprovalComment != null) {
          status = OwnerFolderStatus.REJECTED_BY_CENTRAL_ADMIN;
        }

        if (item.status === 'APPROVED' && item.isFreezed ) {
          status = OwnerFolderStatus.FREEZED;
        }

        return {
          ...item,
          status,
          canSubmit,
          canVerify,
          canApprove,
          actions: groupedActions[item.id] ?? []
        };
      })
    );

    return transferResults;

  }


  async getTransferHistory(id: string) {
    const ownerFolder = await this.prisma.ownerFolder.findFirst({
      where: { id },
      include: {
        owner: true,
        previousOwnerFolder: { include: { owner: true } },
      },
    });

    if (!ownerFolder) {
      throw new BadRequestException("Invalid owner folder to view transaction history!");
    }

    const transferHistory: {
      ownerName: string;
      TransferredFrom: string | null;
      transferredAt: Date | null;
      isCurrent: boolean;
      transferType:TransferType
    }[] = [];

    // Start with the current owner folder
    let loopOwnerFolder: any = ownerFolder;
    let isCurrent = true;

    while (loopOwnerFolder) {
      // Find action if no previous owner
      const action = loopOwnerFolder.previousOwnerFolder
        ? null
        : await this.prisma.actions.findFirst({
            where: {
              action: "APPROVED BY CENTRAL",
              modelName: "OwnerFolder",
              rowId: loopOwnerFolder.id,
            },
          });

      transferHistory.push({
        ownerName: loopOwnerFolder.owner.name,
        TransferredFrom: loopOwnerFolder.previousOwnerFolder?.owner?.name ?? null,
        transferredAt: loopOwnerFolder.previousOwnerFolder
          ? loopOwnerFolder.createdAt
          : action?.createdAt ?? null,
        isCurrent,
        transferType:loopOwnerFolder.transferType
      });

      // Move to previous owner folder
      loopOwnerFolder = loopOwnerFolder.previousOwnerFolder
        ? await this.prisma.ownerFolder.findFirst({
            where: { id: loopOwnerFolder.previousOwnerFolder.id },
            include: { owner: true, previousOwnerFolder: { include: { owner: true } } },
          })
        : null;

      isCurrent = false;
    }

    return transferHistory;
  }



  async getOwnerFolderMyStatus(id: string)
  {

    const myFolder=await this.prisma.ownerFolder.findFirst({
      where:{
        id:id
      }
    });

  }

  async getOwnerFoldersAndDocuments(params: {
    ownerFolderId: string;
    permissions: string[]
  },userId:string) {
    const { ownerFolderId } = params;
    const { permissions } = params;


    const ownerFolder=await this.prisma.ownerFolder.findFirst({
      where:{
        id:ownerFolderId
      }
    });

    if(!ownerFolder)
    {
      return new BadRequestException("Invalid owner folder ID!");
    }

    // ----------------------------------------------------------
    // Fetch folders + files
    // ----------------------------------------------------------
    const folders = await this.prisma.folder.findMany({
      where: {
        ownerFolderId,
        parentId: null,
      },
      include: {
        children: true,
        documents:true
      }
    });

    const canFreeze = permissions?.includes('freeze-owner-folder') || false;


    let canViewAll = true;
    
    const currentChangeRequest=await this.prisma.changeRequest.findFirst({
      where:{
        ownerFolderId:ownerFolderId,
        NOT:{
          status:RequestStatus.APPROVED_CENTRAL
        }
      }
    });

    if (currentChangeRequest) {
      canViewAll =
          (currentChangeRequest.requestedById === userId && currentChangeRequest.status!=RequestStatus.CREATED) ||
          currentChangeRequest.assignedToId === userId ||
          currentChangeRequest.subcityAdminId === userId && currentChangeRequest.status!=RequestStatus.CREATED ||
          currentChangeRequest.centralAdminId === userId;
      
    }

    const where: any = {
      ownerFolderId,
      folderId: null,
    };

    if ( canViewAll && !canFreeze) {
      where.NOT = {
        status: DocumentStatus.DELETED,
      };
    } 
    else if(!canViewAll) {
      where.status = DocumentStatus.APPROVED;
    }

    const files = await this.prisma.document.findMany({ where });

    // ----------------------------------------------------------
    // Fetch ACTIONS for these documents in ONE QUERY
    // ----------------------------------------------------------
    const docIds = files.map((f) => f.id);

    const actions = await this.prisma.actions.findMany({
      where: {
        modelName: "Document",
        rowId: { in: docIds },
      },
      include:{
        createdBy:true
      }
    });

    // ----------------------------------------------------------
    // Group actions by documentId
    // ----------------------------------------------------------
    const grouped = docIds.reduce((acc, id) => {
      acc[id] = [];
      return acc;
    }, {} as Record<string, any[]>);

    for (const act of actions) {
      grouped[act.rowId].push(act);
    }

    // ----------------------------------------------------------
    // Attach actions to files
    // ----------------------------------------------------------
    const finalFiles = files.map((file) => {
      let action = 'VIEW';

      if (file.status === DocumentStatus.DELETED) {
        action = canFreeze ? 'UNFREEZE' : 'VIEW';
      } 
      else if (file.status === DocumentStatus.APPROVED) {
        action = canFreeze ? 'FREEZE' : 'VIEW';
      }
      else if (ownerFolder.status !== OwnerFolderStatus.APPROVED) {
        if (
          ownerFolder.status === OwnerFolderStatus.CREATED &&
          ownerFolder.createdById === userId &&
          file.status === DocumentStatus.CREATED
        ) {
          action = 'ENCODE';
        } 
        else if (
          ownerFolder.status === OwnerFolderStatus.SUBMITTED &&
          ownerFolder.subcityAdminId === userId
        ) {
          action = 'VERIFY';
        } 
        else if (
          ownerFolder.status === OwnerFolderStatus.VERIFIED &&
          ownerFolder.centralAdminId === userId
        ) {
          action = 'APPROVE';
        }
      }
      else if(currentChangeRequest)
      {
        if (
          currentChangeRequest.status === RequestStatus.CREATED &&
          currentChangeRequest.requestedById === userId &&
          file.status === DocumentStatus.CREATED
        ) {
          action = 'ENCODE';
        } 
        else if (
          currentChangeRequest.status === RequestStatus.SUBMITTED &&
          currentChangeRequest.subcityAdminId === userId
        ) {
          action = 'VERIFY';
        } 
        else if (
          currentChangeRequest.status === RequestStatus.APPROVED_SUBCITY &&
          currentChangeRequest.centralAdminId === userId
        ) {
          action = 'APPROVE';
        }
      }

      return {
        ...file,
        actions: [...(grouped[file.id] ?? []), action],
      };
    });

    const _folders = folders.map((folder) => {
      let canUpdate = false;
      let canDelete = false;

      
      if (ownerFolder.status === OwnerFolderStatus.CREATED && ownerFolder.createdById === userId) {
        if(folder.status === DocumentStatus.CREATED)
        {
           canUpdate = true;
           if(folder.children.length==0 && folder.documents.length==0)
           {
             canDelete = true;
           }
        }
      }
      else if(currentChangeRequest && currentChangeRequest.assignedToId === userId)
      {
        if(folder.status === DocumentStatus.CREATED)
        {
           canUpdate = true;
           if(folder.children.length==0 && folder.documents.length==0)
           {
             canDelete = true;
           }
        }
      }


      return {
        ...folder,
        canUpdate,
        canDelete
      };

    });

    return {
      folders:_folders,
      files: finalFiles,
    };
  }



  async getFolderFoldersAndDocuments(params: {
    folderId: string;
    permissions: string[]
  },userId:string) {

    const { folderId } = params;
    const { permissions } = params;


    const folder = await this.prisma.folder.findFirst({
      where: {
        id: folderId,
      }
    });

    if(!folder)
    {
      return new BadRequestException("Invalid folder ID!");
    }


    const ownerFolder=await this.prisma.ownerFolder.findFirst({
      where:{
        id:folder.ownerFolderId
      }
    });

    if(!ownerFolder)
    {
      return new BadRequestException("Invalid owner folder ID!");
    }

    const folders = await this.prisma.folder.findMany({
      where: {
        parentId: folderId,
      },
      include: {
        children: true,
        documents:true
      }
    });

    const canFreeze = permissions?.includes('freeze-owner-folder') || false;


    let canViewAll = true;
    
    const currentChangeRequest=await this.prisma.changeRequest.findFirst({
      where:{
        ownerFolderId:ownerFolder.id,
        NOT:{
          status:RequestStatus.APPROVED_CENTRAL
        }
      }
    });

    if (currentChangeRequest) {
      canViewAll =
          (currentChangeRequest.requestedById === userId && currentChangeRequest.status!=RequestStatus.CREATED) ||
          currentChangeRequest.assignedToId === userId ||
          currentChangeRequest.subcityAdminId === userId && currentChangeRequest.status!=RequestStatus.CREATED||
          currentChangeRequest.centralAdminId === userId;
    }

    const where: any = {
      folderId: folderId,
    };

    if ( canViewAll && !canFreeze) {
      where.NOT = {
        status: DocumentStatus.DELETED,
      };
    } else if(!canViewAll) {
      where.status = DocumentStatus.APPROVED;
    }

    const files = await this.prisma.document.findMany({ where });

    // ----------------------------------------------------------
    // Fetch ACTIONS for these documents in ONE QUERY
    // ----------------------------------------------------------
    const docIds = files.map((f) => f.id);

    const actions = await this.prisma.actions.findMany({
      where: {
        modelName: "Document",
        rowId: { in: docIds },
      },
      include:{
        createdBy:true
      }
    });

    // ----------------------------------------------------------
    // Group actions by documentId
    // ----------------------------------------------------------
    const grouped = docIds.reduce((acc, id) => {
      acc[id] = [];
      return acc;
    }, {} as Record<string, any[]>);

    for (const act of actions) {
      grouped[act.rowId].push(act);
    }

    // ----------------------------------------------------------
    // Attach actions to files
    // ----------------------------------------------------------
    const finalFiles = files.map((file) => {
      let action = 'VIEW';

      if (file.status === DocumentStatus.DELETED) {
        action = canFreeze ? 'UNFREEZE' : 'VIEW';
      } 
      else if (file.status === DocumentStatus.APPROVED) {
        action = canFreeze ? 'FREEZE' : 'VIEW';
      }
      else if (ownerFolder.status !== OwnerFolderStatus.APPROVED) {
        if (
          ownerFolder.status === OwnerFolderStatus.CREATED &&
          ownerFolder.createdById === userId &&
          file.status === DocumentStatus.CREATED
        ) {
          action = 'ENCODE';
        } 
        else if (
          ownerFolder.status === OwnerFolderStatus.SUBMITTED &&
          ownerFolder.subcityAdminId === userId
        ) {
          action = 'VERIFY';
        } 
        else if (
          ownerFolder.status === OwnerFolderStatus.VERIFIED &&
          ownerFolder.centralAdminId === userId
        ) {
          action = 'APPROVE';
        }
      }
      else if(currentChangeRequest)
      {
        if (
          currentChangeRequest.status === RequestStatus.CREATED &&
          currentChangeRequest.requestedById === userId &&
          file.status === DocumentStatus.CREATED
        ) {
          action = 'ENCODE';
        } 
        else if (
          currentChangeRequest.status === RequestStatus.SUBMITTED &&
          currentChangeRequest.subcityAdminId === userId
        ) {
          action = 'VERIFY';
        } 
        else if (
          currentChangeRequest.status === RequestStatus.APPROVED_SUBCITY &&
          currentChangeRequest.centralAdminId === userId
        ) {
          action = 'APPROVE';
        }
      }

      return {
        ...file,
        actions: [...(grouped[file.id] ?? []), action],
      };
    });


    const _folders = folders.map((folder) => {
      let canUpdate = false;
      let canDelete = false;

      
      if (ownerFolder.status === OwnerFolderStatus.CREATED && ownerFolder.createdById === userId) {
        if(folder.status === DocumentStatus.CREATED)
        {
           canUpdate = true;
           if(folder.children.length==0 && folder.documents.length==0)
           {
             canDelete = true;
           }
        }
      }
      else if(currentChangeRequest && currentChangeRequest.assignedToId === userId)
      {
        if(folder.status === DocumentStatus.CREATED)
        {
           canUpdate = true;
           if(folder.children.length==0 && folder.documents.length==0)
           {
             canDelete = true;
           }
        }
      }


      return {
        ...folder,
        canUpdate,
        canDelete
      };

    });


    return {
      folders:_folders,
      files: finalFiles,
    };
  }


  async getOwnerVerificationApprovalTask(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
      },
    });

    if (!user) {
      throw new BadRequestException('You are invalid user!');
    }

    if (!user.role) {
      throw new BadRequestException('You do not have any role!');
    }

    const permissionNames = user.role.permissions.map((p) => p.permission.name);

    // ----------------------------------------------
    // STEP 1 — CHECK IF USER ALREADY HAS ASSIGNED TASK
    // ----------------------------------------------
    const assignedOrConditions: any[] = [];

    if (permissionNames.includes('verify-owner-folder')) {
      assignedOrConditions.push({
        subcityAdminId: userId,
        status: 'SUBMITTED',
      });
    }

    if (permissionNames.includes('approve-owner-folder')) {
      assignedOrConditions.push({
        centralAdminId: userId,
        status: 'VERIFIED',
      });
    }

    if (assignedOrConditions.length > 0) {
      const existingAssigned = await this.prisma.ownerFolder.findFirst({
        where: { OR: assignedOrConditions },
      });

      if (existingAssigned) {
        throw new BadRequestException('First complete your task');
      }
    }

    const conditions: any[] = [];

    // Permission: verify-owner-folder
    if (permissionNames.includes('verify-owner-folder') && user.subcityId) {
      conditions.push({
        status: 'SUBMITTED',
        subcityAdminId: null,
        woreda: {
          is: {
            subcityId: user.subcityId,
          },
        },
      });
    }

    // Permission: approve-owner-folder
    if (permissionNames.includes('approve-owner-folder')) {
      conditions.push({
        status: 'VERIFIED',
        centralAdminId: null,
        woreda: {
          is: {
            subcityId: user.subcityId,
          },
        }
      });
    }

    // If user has no valid permissions
    if (conditions.length === 0) {
      throw new BadRequestException(
        "You don't have permission to perform any action.",
      );
    }

    // Fetch the oldest task from either group
    const task = await this.prisma.ownerFolder.findFirst({
      where: {
        OR: conditions,
      },
      orderBy: { createdAt: 'asc' }, // oldest first
      include: {
        owner: true,
        documentCategory: true,
        woreda: { include: { subcity: true } },
      },
    });

    if (!task) {
      throw new BadRequestException('There is no new available task');
    }

    if (task.status == 'SUBMITTED') {
      const updated = await this.prisma.ownerFolder.update({
        where: { id: task.id },
        data: { subcityAdminId: userId },
        include: {
          owner: true,
          woreda: { include: { subcity: true } },
          documentCategory: true,
        },
      });

      return {
        ownerFolderId: updated.id,
        serialNum: updated.serialNum,
        titleDeedNum: updated.titleDeedNum,
        ownerId: updated.ownerId,
        ownerName: updated.owner?.name ?? null,

        woredaId: updated.woredaId,
        subcityId: updated.woreda.subcityId,
        woredaName: updated.woreda?.name ?? null,
        subcityName: updated.woreda?.subcity?.name ?? null,

        categoryId: updated.documentCategoryId,
        documentCategoryName: updated.documentCategory?.name ?? null,
        documentCategoryType: updated.documentCategory?.categoryType ?? null,

        status: updated.status,
        subcityAdminId: updated.subcityAdminId,
        centralAdminId: updated.centralAdminId,
      };
    }

    if (task.status == 'VERIFIED') {
      const updated = await this.prisma.ownerFolder.update({
        where: { id: task.id },
        data: { centralAdminId: userId },
        include: {
          owner: true,
          woreda: { include: { subcity: true } },
          documentCategory: true,
        },
      });

      return {
        ownerFolderId: updated.id,
        serialNum: updated.serialNum,
        titleDeedNum: updated.titleDeedNum,
        ownerId: updated.ownerId,
        ownerName: updated.owner?.name ?? null,

        woredaId: updated.woredaId,
        subcityId: updated.woreda.subcityId,
        woredaName: updated.woreda?.name ?? null,
        subcityName: updated.woreda?.subcity?.name ?? null,

        categoryId: updated.documentCategoryId,
        documentCategoryName: updated.documentCategory?.name ?? null,
        documentCategoryType: updated.documentCategory?.categoryType ?? null,

        status: updated.status,
        subcityAdminId: updated.subcityAdminId,
        centralAdminId: updated.centralAdminId,
      };
    }

    throw new BadRequestException('Something goes wrong!');
  }

  async getOwnerVerificationApprovalTaskCount(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
      },
    });

    if (!user) {
      throw new BadRequestException('You are invalid user!');
    }

    if (!user.role) {
      throw new BadRequestException('You do not have any role!');
    }

    const permissionNames = user.role.permissions.map((p) => p.permission.name);

    // ----------------------------------------------
    // STEP 1 — CHECK IF USER ALREADY HAS ASSIGNED TASK
    // ----------------------------------------------
    const assignedOrConditions: any[] = [];

    if (permissionNames.includes('verify-owner-folder')) {
      assignedOrConditions.push({
        subcityAdminId: userId,
        status: 'SUBMITTED',
      });
    }

    if (permissionNames.includes('approve-owner-folder')) {
      assignedOrConditions.push({
        centralAdminId: userId,
        status: 'VERIFIED',
      });
    }

  

    const conditions: any[] = [];

    // Permission: verify-owner-folder
    if (permissionNames.includes('verify-owner-folder') && user.subcityId) {
      conditions.push({
        status: 'SUBMITTED',
        subcityAdminId: null,
        woreda: {
          is: {
            subcityId: user.subcityId,
          },
        },
      });
    }

    // Permission: approve-owner-folder
    if (permissionNames.includes('approve-owner-folder')) {
      conditions.push({
        status: 'VERIFIED',
        centralAdminId: null,
        woreda: {
          is: {
            subcityId: user.subcityId,
          },
        }
      });
    }

    // If user has no valid permissions
    if (conditions.length === 0) {
      throw new BadRequestException(
        "You don't have permission to perform any action.",
      );
    }

    return {
      "count":await this.prisma.ownerFolder.count({
                where: { OR: conditions },
              })
    };
  }


  async AssignOwnerFolderVerification(ownerFolderId: string, assignTo: string) {
    const of = await this.prisma.ownerFolder.findUnique({
      where: { id: ownerFolderId },
      include: {
        woreda: true,
      },
    });

    if (!of)
      throw new NotFoundException(
        `Owner folder with ID of ${ownerFolderId} not found`,
      );

    if (of.subcityAdminId) {
      throw new NotFoundException(
        'This owner folder verification is assigned to other person!',
      );
    }

    const assignToUser = await this.prisma.user.findFirst({
      where: {
        id: assignTo,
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

    if (!assignToUser) {
      throw new NotFoundException('You are invalid person for this system!');
    }

    if(!assignToUser.role)
    {
      throw new NotFoundException('This user has not this system!');
    }

    let isHasPermission=false;
    for(const permission of assignToUser.role.permissions)
    {
      if(permission.permission.name=="verify-owner-folder")
      {
        isHasPermission=true;
      }
    }

    if(!isHasPermission)
    {
      throw new NotFoundException('This user has no permission of owner folder verification!');
    }

    if(assignToUser.subcityId != of.woreda.subcityId)
    {
      throw new NotFoundException('This owner folder is not belongs to your subcity!');
    }


    await this.prisma.document.updateMany({
      where:{ownerFolderId:ownerFolderId},
      data:{
        status:OwnerFolderStatus.SUBMITTED
      }
    });
    
    return await this.prisma.ownerFolder.update({
      where:{id:ownerFolderId},
      data:{
        subcityAdminId:assignTo
      }
    });

  }


  async AssignOwnerFolderApproval(ownerFolderId: string, assignTo: string){


    const of = await this.prisma.ownerFolder.findUnique({ where: { id: ownerFolderId },include:{
      woreda:true
    }});

    if (!of) throw new NotFoundException(`Owner folder with ID of ${ownerFolderId} not found`);

    if(of.status != OwnerFolderStatus.VERIFIED)
    {
      throw new NotFoundException(`This owner folder status is not verification`);
    }

    const assignToUser=await this.prisma.user.findFirst({
      where:{
        id:assignTo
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


    if(!assignToUser)
    {
      throw new NotFoundException('You are invalid person for this system!');
    }

    if(!assignToUser.role)
    {
      throw new NotFoundException('This user has not this system!');
    }

    let isHasPermission=false;
    for(const permission of assignToUser.role.permissions)
    {
      if(permission.permission.name=="verify-owner-folder")
      {
        isHasPermission=true;
      }
    }

    if(!isHasPermission)
    {
      throw new NotFoundException('This user has no permission of owner folder verification!');
    }

    if(assignToUser.subcityId != of.woreda.subcityId)
    {
      throw new NotFoundException('This owner folder is not belongs to your subcity!');
    }

     await this.prisma.document.updateMany({
      where:{ownerFolderId:ownerFolderId},
      data:{
        status:OwnerFolderStatus.VERIFIED
      }
    });
    

    return await this.prisma.ownerFolder.update({
      where: { id: ownerFolderId },
      data: {
        subcityAdminId: assignTo,
      },
    });
  }


  async getAllUncompletedTasks(userId: string) {
     const ownerFolders = await this.prisma.ownerFolder.findMany({
      where: {
        OR: [
          {
            subcityAdminId: userId,
            status: OwnerFolderStatus.SUBMITTED,
          },
          {
            centralAdminId: userId,
            status: OwnerFolderStatus.VERIFIED,
          },
        ],
      },
      include: {
        owner: true,
        woreda: {
          include: {
            subcity: true,
          },
        },
        documentCategory: true,
      },
    });

    // Map the results to your desired format
    const result = ownerFolders.map((updated) => ({
      ownerFolderId: updated.id,
      serialNum: updated.serialNum,
      name:updated.name,
      titleDeedNum: updated.titleDeedNum,
      ownerId: updated.ownerId,
      ownerName: updated.owner?.name ?? null,

      woredaId: updated.woredaId,
      subcityId: updated.woreda?.subcityId ?? null,
      woredaName: updated.woreda?.name ?? null,
      subcityName: updated.woreda?.subcity?.name ?? null,

      categoryId: updated.documentCategoryId,
      documentCategoryName: updated.documentCategory?.name ?? null,
      documentCategoryType: updated.documentCategory?.categoryType ?? null,

      status: updated.status,
      subcityAdminId: updated.subcityAdminId,
      centralAdminId: updated.centralAdminId,
    }));

    return result;

  }

  async getAllUncompletedTasksCount(userId: string) {
    const count = await this.prisma.ownerFolder.count({
      where: {
        OR: [
          {
            subcityAdminId: userId,
            status: OwnerFolderStatus.SUBMITTED,
          },
          {
            centralAdminId: userId,
            status: OwnerFolderStatus.VERIFIED,
          },
        ],
      },
    });


    return {
      "count":count
    };

  }

  async getDocumentComents(docId: string)
  {
    return await this.prisma.actions.findMany({
      where:{
        rowId:docId,
        modelName:"Document"
      },
      include:{
        createdBy:true
      }
    });
  }

  async getOwnershipComments(ownershipId: string)
  {
    return await this.prisma.actions.findMany({
      where:{
        rowId:ownershipId,
        modelName:"OwnerFolder"
      },
      include:{
        createdBy:true
      }
    });
  }

  async GetTitleDeedUrl(ownerFolderId: string) {
    const ownerFolder = await this.prisma.ownerFolder.findUnique({
      where: { id: ownerFolderId },
    });

    if (!ownerFolder) throw new NotFoundException('Owner folder not found');

    if(!ownerFolder.titleDeedFile)
    {
      throw new NotFoundException('Title deed not found for this ownership!');
    }

    return await this.obs.getObjectUrl(ownerFolder.titleDeedFile);
  }

  async freezeUnfreezeOwnerFolder(ownerFolderId:string,userId:string)
  {
    const ownerFolder=await this.prisma.ownerFolder.findFirst({
      where:{
        id:ownerFolderId
      }
    });

    if(!ownerFolder)
    {
      throw new NotFoundException('Invalid owner folder!');
    }

    if(ownerFolder.status != OwnerFolderStatus.APPROVED)
    {
      throw new NotFoundException('Only a owner folder with APPROVED status can be freezed and Unfreezed!');
    }


     await this.prisma.actions.create({
        data: { 
          action: ownerFolder.isFreezed?'UNFREEZED BY CENTRAL':'FREEZED BY CENTRAL',
          modelName:'OwnerFolder',
          rowId:ownerFolderId,
          createdById:userId
        }
      });

    return await this.prisma.ownerFolder.update({
      where:{
        id:ownerFolderId
      },
      data:{
        isFreezed:!ownerFolder.isFreezed
      }
    });
  }


  async freezeUnfreezeDocument(docId:string,userId:string)
  {
    const document=await this.prisma.document.findFirst({
      where:{
        id:docId
      },
      include:{
        ownerFolder:true
      }
    });

    if(!document)
    {
      throw new NotFoundException('Invalid document!');
    }

    if(document.status != DocumentStatus.APPROVED && document.status != DocumentStatus.DELETED)
    {
      throw new NotFoundException('You can not freeze and unfreeze this document!');
    }

    if(document.ownerFolder.status != OwnerFolderStatus.APPROVED)
    {
      throw new NotFoundException('You can not freeze and unfreeze document IN THIS ownerfolder!');
    }

     await this.prisma.actions.create({
        data: { 
          action: document.status == DocumentStatus.DELETED?'UNFREEZED BY CENTRAL':'FREEZED BY CENTRAL',
          modelName:'OwnerFolder',
          rowId:docId,
          createdById:userId
        }
      });

    return await this.prisma.document.update({
      where:{
        id:docId
      },
      data:{
        status:document.status == DocumentStatus.DELETED?DocumentStatus.APPROVED:DocumentStatus.DELETED
      }
    });
  }
  
}
