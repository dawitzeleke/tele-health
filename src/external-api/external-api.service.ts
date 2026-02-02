import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { ObsService } from 'src/obs/obs.service';
import { ConfigService } from '@nestjs/config';
import { OwnerFolderStatus, DocumentStatus, CategoryType } from '@prisma/client';
import { ExternalOwnerFolderSearchDto } from './dto/search-owner-folder.dto';
import { RaiseIssueDto } from './dto/raised-issue.dto';
import { CreateTransferNotificationDto } from './dto/transfer-notification.dto';
import { CreateLegalizeNotificationDto } from './dto/legalize-notification.dto';

@Injectable()
export class ExternalApiService {
  constructor(
    private prisma: PrismaService,
    private obs: ObsService,
    private config: ConfigService,
  ) {}

  // Validate IP (from express req.ip)
  validateClientIp(ip: string) {
    const allowedIp = this.config.get<string>('ALLOWED_API_IP');
    if (!allowedIp) return true;

    if (!ip || ip !== allowedIp) {
      throw new ForbiddenException('IP not allowed');
    }
  }



async getNestedByOwnerFolderId(id: string) {
  const ownerFolder = await this.prisma.ownerFolder.findUnique({
    where: { id },
    include: {
      Document: {
        where: { status: DocumentStatus.APPROVED, folderId: null },
        select: { id: true, name: true },
      },
      documentCategory:true
    },
  });

  if (!ownerFolder || ownerFolder.status !== OwnerFolderStatus.APPROVED) {
    throw new NotFoundException('OwnerFolder not found or not approved');
  }

  const allFolders = await this.prisma.folder.findMany({
    where: { ownerFolderId: id },
    include: {
      documents: {
        where: { status: DocumentStatus.APPROVED },
        select: { id: true, name: true },
      },
    },
  });

  const buildHierarchy = (parentId: string | null): any[] => {
    return allFolders
      .filter(f => f.parentId === parentId)
      .map(f => ({
        id: f.id,
        name: f.name,
        documents: f.documents ?? [],
        children: buildHierarchy(f.id),
      }));
  };

  const nestedFolders = buildHierarchy(null);

  const documents=ownerFolder.Document;
  if(ownerFolder.documentCategory.categoryType == CategoryType.LEGALIZED)
  {
    documents.push({
      id:ownerFolder.id+"_TITLE_DEED",
      name:"Title Deed File"
    });
  }


  return {
    id: ownerFolder.id,
    folders: nestedFolders,
    documents: documents // root-level documents here
  };
}

async getNestedByRefNo(refNo: string) {
  const ownerFolder = await this.prisma.ownerFolder.findFirst({
    where: { refNo, status: OwnerFolderStatus.APPROVED, isFreezed: false },
    include: {
      Document: {
        where: { status: DocumentStatus.APPROVED, folderId: null },
        select: { id: true, name: true },
      },
      documentCategory:true
    },
  });

  if (!ownerFolder) throw new NotFoundException('refNo not found or not approved');

  const allFolders = await this.prisma.folder.findMany({
    where: { ownerFolderId: ownerFolder.id },
    include: {
      documents: {
        where: { status: DocumentStatus.APPROVED },
        select: { id: true, name: true },
      },
    },
  });

  const buildHierarchy = (parentId: string | null): any[] => {
    return allFolders
      .filter(f => f.parentId === parentId)
      .map(f => ({
        id: f.id,
        name: f.name,
        documents: f.documents ?? [],
        children: buildHierarchy(f.id),
      }));
  };

  const nestedFolders = buildHierarchy(null);


  const documents=ownerFolder.Document;
  if(ownerFolder.documentCategory.categoryType == CategoryType.LEGALIZED)
  {
    documents.push({
      id:ownerFolder.id+"_TITLE_DEED",
      name:"Title Deed File"
    });
  }


  return {
    id: ownerFolder.id,
    folders: nestedFolders,
    documents: documents // root-level documents here
  };

 
}



  // 4) Check refNo exists
  async checkRefNo(refNo: string) {
    if(!refNo)
    {
      throw new NotFoundException('Invalid reference number!');
    }

    const exists = await this.prisma.ownerFolder.findFirst({
      where: { refNo },
    });

    if(!exists)
    {
      throw new NotFoundException('Invalid reference number!');
    }

    if(exists.status != OwnerFolderStatus.APPROVED)
    {
      throw new NotFoundException('This refrence number is not in APPROVED status!');
    }

    if(exists.isFreezed )
    {
      throw new NotFoundException('This refrence number is freezed!');
    }


    return { exists };
    
  }

  // 5) Get document URL (approved only)
  async getApprovedDocumentUrl(documentId: string, viewerName: string, viewerId: string) {

    if (documentId.endsWith("_TITLE_DEED")) {
        const ownerFolderId = documentId.slice(0, -11);
        
        const ownerFolder = await this.prisma.ownerFolder.findFirst({
            where: { id: ownerFolderId }
        });

        if (!ownerFolder) {
            throw new NotFoundException('Invalid title deed!');
        }

        if (!ownerFolder.titleDeedFile) {
            throw new NotFoundException('Invalid title deed file!');
        }

        const url = await this.obs.getObjectUrl(ownerFolder.titleDeedFile);

        await this.prisma.viewDocumentLog.create({
            data: {
                viewerName,
                viewerId: viewerId || null,
                titleDeedId: ownerFolder.id,
            }
        });

        return { realUrl: ownerFolder.titleDeedFile, url };
    }

    
    if(!viewerName)
    {
      throw new NotFoundException('Viewer name required!');
    }
    if(!viewerId)
    {
      throw new NotFoundException('Viewer ID required!');
    }
    const doc = await this.prisma.document.findFirst({
      where: {
        id: documentId,
        status: DocumentStatus.APPROVED      
      },
      include: {
        ownerFolder: true,
      }
    });

    if (!doc) throw new NotFoundException('Document not found or not approved');

    if (doc.ownerFolder.status != OwnerFolderStatus.APPROVED || doc.ownerFolder.isFreezed) {
      throw new NotFoundException('You can not view document for DISABLED or FREEZED folder!');
    }

    // Log the view
   

    const url = await this.obs.getObjectUrl(doc.storageKey);
    
     await this.prisma.viewDocumentLog.create({
      data: {
        viewerName: viewerName,
        viewerId: viewerId || null,
        DocumentId: doc.id,
      }
    });
    
    return { realUrl:doc.storageKey,url:url };
  }




  async paginatedSearch(dto: ExternalOwnerFolderSearchDto) {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: any = {
      status: 'APPROVED',
      isFreezed:false,
      AND: []
    };



    // Filter by subcity via nested relation (contains, case-insensitive)
    if (dto.subcity) {
      where.AND.push({
        woreda: {
          subcity: {
            name: { contains: dto.subcity, mode: 'insensitive' }
          }
        }
      });
    }

    // Filter by woreda via nested relation (contains, case-insensitive)
    if (dto.woreda) {
      where.AND.push({
        woreda: {
          name: { contains: dto.woreda, mode: 'insensitive' }
        }
      });
    }

    // General search
    if (dto.search) {
      // Wrap OR inside AND so it works with other filters
      where.AND.push({
        OR: [
          { titleDeedNum: { contains: dto.search, mode: 'insensitive' } },
          { oldTitleDeedNum: { contains: dto.search, mode: 'insensitive' } },
          { refNo: { contains: dto.search, mode: 'insensitive' } },
          { serialNum: { contains: dto.search, mode: 'insensitive' } },
          { owner: { ownerIdNumber: { contains: dto.search, mode: 'insensitive' } } },
          { owner: { name: { contains: dto.search, mode: 'insensitive' } } },
          { documentCategory: { name: { contains: dto.search, mode: 'insensitive' } } }
        ]
      });
    }

    // Execute query with pagination
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.ownerFolder.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          ownerId: true,
          owner: {
            select: {
              name: true,
              ownerIdNumber: true,
            }
          },
          documentCategory: {
            select: { name: true }
          },
          titleDeedNum: true,
          oldTitleDeedNum: true,
          refNo: true,
          serialNum: true,
          woreda: {
            select: {
              name: true,
              subcity: {
                select: { name: true }
              }
            }
          }
        }
      }),
      this.prisma.ownerFolder.count({ where })
    ]);

    // Flatten nested relations
    const data = rows.map((item) => ({
      id: item.id,
      ownerId: item.ownerId,
      ownerName: item.owner?.name ?? null,
      ownerIdNumber: item.owner?.ownerIdNumber ?? null,
      categoryName: item.documentCategory?.name ?? null,
      titleDeedNum: item.titleDeedNum,
      oldTitleDeedNum: item.oldTitleDeedNum,
      refNo: item.refNo,
      serialNo: item.serialNum,
      subcityName: item.woreda?.subcity?.name ?? null,
      woredaName: item.woreda?.name ?? null,
    }));

    return {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data,
    };
  }



  async raiseIssue(dto: RaiseIssueDto)
  {

      
      let issueRefNo: string;

      while (true) {
        issueRefNo = `Issue-${Math.floor(100000000 + Math.random() * 900000000)}`;

        const exists = await this.prisma.raisedIssue.findFirst({
          where: { issueRefNo },
        });

        if (!exists) break;
      }

      await this.prisma.raisedIssue.create({
        data: {
          issueRaisedBy: dto.issueRaisedBy,
          customerName: dto.customerName,
          subcityName: dto.subcityName,
          woredaName: dto.woredaName,
          titleDeedNum: dto.titleDeedNum,
          issueDetail: dto.issueDetail,
          refNo: dto.refNo,
          issueRefNo,
        },
      });

      return { message: 'Submitted successfully!' };

  }



  async transferNotification(
    dto: CreateTransferNotificationDto,
    files: {
      newTitleDeedFile?: Express.Multer.File[];
      transferredToPhoto?: Express.Multer.File[];
    },
  ) {
    if (!files?.newTitleDeedFile?.[0]) {
      throw new BadRequestException('New title deed file is required!');
    }

    const newTitleDeed = files.newTitleDeedFile[0];
    const photo = files.transferredToPhoto?.[0];

    // save new title deed file
    const newTitleDeedPath = `owner-folders/${dto.newTitleDeedNumber}/${Date.now()}-${newTitleDeed.originalname}`;
    await this.obs.uploadObject(
      newTitleDeed.buffer,
      newTitleDeedPath,
      newTitleDeed.mimetype,
    );
 
    // save photo if exists
    let photoPath: string | null = null;
    if (photo) {
      photoPath = `owner-folders/${dto.newTitleDeedNumber}/${Date.now()}-${photo.originalname}`;
      await this.obs.uploadObject(
        photo.buffer,
        photoPath,
        photo.mimetype,
      );
    }

    let transferRefNo: string;

      while (true) {
        transferRefNo = `TN-${Math.floor(100000000 + Math.random() * 900000000)}`;

        const exists = await this.prisma.transferNotification.findFirst({
          where: { transferRefNo },
        });

        if (!exists) break;
      }
   

    await this.prisma.transferNotification.create({
      data: {
        transferredFrom: dto.transferredFrom,
        subcityName: dto.subcityName,
        woredaName: dto.woredaName,
        oldTitleDeedNum: dto.oldTitleDeedNum,
        refNo: dto.refNo,
        transferRefNo:transferRefNo,
        newTitleDeedNumber: dto.newTitleDeedNumber,
        newTitleDeedFile: newTitleDeedPath,

        transferredTo: dto.transferredTo,
        transferredToID: dto.transferredToID,
        transferredToIDType: dto.transferredToIDType,
        transferredToPhone: dto.transferredToPhone,
        transferredToEmail: dto.transferredToEmail,
        transferredToAddress: dto.transferredToAddress,
        transferredToPhoto: photoPath,
        purpose:dto.purpose
      },
    });

    return { message: 'Transfer notification submitted successfully!' };
  }



  async legalizeNotification(
    dto: CreateLegalizeNotificationDto,
    files: {
      newTitleDeedFile?: Express.Multer.File[];
    },
  ) {
    if (!files?.newTitleDeedFile?.[0]) {
      throw new BadRequestException('New title deed file is required!');
    }

    const newTitleDeed = files.newTitleDeedFile[0];

    // save new title deed file
    const newTitleDeedPath = `owner-folders/${dto.newTitleDeedNumber}/${Date.now()}-${newTitleDeed.originalname}`;

    await this.obs.uploadObject(
      newTitleDeed.buffer,
      newTitleDeedPath,
      newTitleDeed.mimetype,
    );
 

    let legalizingRefNo: string;

      while (true) {
        legalizingRefNo = `LN-${Math.floor(100000000 + Math.random() * 900000000)}`;

        const exists = await this.prisma.legalizingNotification.findFirst({
          where: { legalizingRefNo },
        });

        if (!exists) break;
      }
   

    await this.prisma.legalizingNotification.create({
      data: {
        ownerName:dto.ownerName,
        subcityName:dto.subcityName,
        woredaName:dto.woredaName,
        legalizingRefNo:legalizingRefNo,
        refNo:dto.refNo,
        newTitleDeedNumber:dto.newTitleDeedNumber,
        newTitleDeedFile :newTitleDeedPath,
        serialNumber:dto.serialNumber,
        newDocCategory:dto.newDocCategory,
        firstPointX:dto.firstPointX,
        firstPointY:dto.firstPointY,
        purpose:dto.purpose,
        otherInfo:dto.otherInfo
      },
    });

    return { message: 'Legalizing notification submitted successfully!' };
  }

}

