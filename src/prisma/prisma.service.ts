// src/prisma/prisma.service.ts
import { Injectable, Scope } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable({ scope: Scope.REQUEST })
export class PrismaService extends PrismaClient {
  public userId?: string; // current user ID for audit

  public ipAddress?: string;
  constructor() {
    super();
    this.wrapModelsWithAudit(['user', 'role','rolehaspermission','subcity',
      'woreda','documentcategory','owner','titledeedpurpose','ownerfolder',
      'folder', 'document','changerequest','transferrequest', 'legalizingrequest',
      'documentversion','ownershipchange','changerequest','requestdetail',
    ]); // list all models you want audited
  }

  private wrapModelsWithAudit(modelsToAudit: string[]) {
    modelsToAudit.forEach((modelName) => {
      const model = (this as any)[modelName];
      if (!model || typeof model !== 'object') return;

      ['create', 'update', 'delete'].forEach((method) => {
        if (typeof model[method] !== 'function') return;

        const original = model[method].bind(model);

        model[method] = async (args: any) => {
          let before: any = null;
          const action = method.toUpperCase();

          if (method === 'update' || method === 'delete') {
            before = await model.findUnique({ where: args.where });
            before = this.sanitizeData(before);
          }

          const result = await original(args);
          const after = this.sanitizeData(result);

          try {
            await (this as any).audit.create({
              data: {
                modelName,
                recordId: result.id,
                action,
                createdBy: this.userId || null,
                changes: before
                  ? { before, after }
                  : { after },
                ipAddress: this.ipAddress || null,
              },
            });
          } catch (err) {
            console.error('Failed to log audit:', err);
          }

          return result;
        };

      });
    });
  }

  private sanitizeData(data: any) {
    if (!data || typeof data !== 'object') return data;

    const clone = { ...data };

    delete clone.password;
    delete clone.firstPassword;
    delete clone.hashedRefreshToken;

    return clone;
  }
}
