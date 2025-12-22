import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditSearchDto } from './dto/audit-search.dto';
import { getUpdatedFieldsDiff } from './audit.utils';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * SEARCH + PAGINATION
   */
  async searchAudits(query: AuditSearchDto) {
    const {
      modelName,
      recordId,
      action,
      createdBy,
      fromDate,
      toDate,
      page,
      limit,
    } = query;

    const where: any = {
      ...(modelName && { modelName }),
      ...(recordId && { recordId }),
      ...(action && { action }),
      ...(createdBy && { createdBy }),
      ...(fromDate || toDate
        ? {
            createdAt: {
              ...(fromDate && { gte: new Date(fromDate) }),
              ...(toDate && { lte: new Date(toDate) }),
            },
          }
        : {}),
    };

    const [total, items] = await this.prisma.$transaction([
      this.prisma.audit.count({ where }),
      this.prisma.audit.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      items,
    };
  }

  /**
   * VIEW AUDIT DETAIL
   */
  async getAuditDetail(id: string) {
    const audit = await this.prisma.audit.findUnique({
      where: { id },
    });

    if (!audit) {
      throw new NotFoundException('Audit log not found');
    }

    return audit;
  }

  
  async getRecordAuditTrail(id: string) {
    const audit = await this.prisma.audit.findFirst({
      where: { id },
    });

    if (!audit) {
      throw new NotFoundException('Audit log not found');
    }

    

    const audits = await this.prisma.audit.findMany({
      where: {
        modelName: audit.modelName,
        recordId: audit.recordId,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return audits;

    return audits
      .map((log) => {
        if (log.action === 'UPDATE' && log.changes) {
          const before = (log.changes as any)?.before;
          const after = (log.changes as any)?.after;

          const diff = getUpdatedFieldsDiff(before, after);

          if (Object.keys(diff).length === 0) {
            return null;
          }

          return {
            ...log,
            changes: diff,
          };
        }

        // CREATE → show full after
        if (log.action === 'CREATE') {
          return {
            ...log,
            changes: (log.changes as any)?.after ?? null,
          };
        }

        // DELETE → show full before
        if (log.action === 'DELETE') {
          return {
            ...log,
            changes: (log.changes as any)?.before ?? null,
          };
        }

        return log;
      })
      .filter(Boolean);
  }

  async GetUniqueModels() {
    const models = await this.prisma.audit.findMany({
      distinct: ['modelName'],
      select: {
        modelName: true,
      },
      orderBy: {
        modelName: 'asc',
      },
    });

    return models.map((m) => m.modelName);
  }


  async getownerFolderAudit(id: string) {

    const ownerFolder=await this.prisma.ownerFolder.findFirst({
      where:{
        id:id
      },
      include:{
        previousOwnerFolder:true,
        owner:true,
        createdBy:true
      }
    });

    if(!ownerFolder)
    {
      throw new BadRequestException("Invalid owner folder!");
    }

    const history: any[] = [];

    if(ownerFolder.previousOwnerFolderId)
    {
       history.push({
        action:"Transfered",
        transferredFrom:{
          "titleDeedNum":ownerFolder.previousOwnerFolder?.titleDeedNum,
          "refNo":ownerFolder.previousOwnerFolder?.refNo,
          "ownerName":ownerFolder.owner.name,
          "ownerIdType":ownerFolder.owner.ownerIdType,
          "ownerId":ownerFolder.owner.ownerIdNumber
        },
        'actionLebel':'Transferred By',
        "doneAt":ownerFolder.createdAt,
        "doneBy":ownerFolder.createdBy.name
       });
    }
    

    const actions = await this.prisma.actions.findMany({
        where: {
          modelName: "OwnerFolder",
          rowId: id
        },
        include:{
          createdBy:true
        }
    });

    for(const action of actions)
    {

       let _action="";
       if(action.action=="VERIFIED BY SUBCITY")
       {
          _action="Verified by subcity";
       }
       else if(action.action=="REJECTED BY SUBCITY")
       {
          _action="Rejected by subcity";
       }
       else if(action.action=="APPROVED BY CENTRAL")
       {
          _action="Approved";
       }
       else if(action.action=="REJECTED BY CENTRAL")
       {
          _action="Rejected while approving";
       }
       else if(action.action=="FREEZED BY CENTRAL")
       {
          _action="Freezed";
       }
       else if(action.action=="UNFREEZED BY CENTRAL")
       {
          _action="Unfreezed";
       }

       history.push({
        action:"Transfered",
        transferredFrom:{
          "titleDeedNum":ownerFolder.previousOwnerFolder?.titleDeedNum,
          "refNo":ownerFolder.previousOwnerFolder?.refNo,
          "ownerName":ownerFolder.owner.name,
          "ownerIdType":ownerFolder.owner.ownerIdType,
          "ownerId":ownerFolder.owner.ownerIdNumber
        },
        'actionLebel':'Transferred By',
        "doneAt":ownerFolder.createdAt,
        "doneBy":ownerFolder.createdBy.name
       });
    }

  }






}
