// src/prisma/prisma.service.ts
import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { ClsService } from 'nestjs-cls';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  private readonly logger = new Logger(PrismaService.name);

  // EXPLICIT RELATION MAP: Tell the auditor exactly what to include for each model
  private readonly relationMap: Record<string, any> = {
    woreda: { subcity: true },
    ownerFolder: { owner: true, woreda: true, purpose: true, documentCategory: true },
    document: { ownerFolder: true, category: true },
    user: { role: true },
    subcity: { woreda: true } // Only if needed
  };

  constructor(private readonly cls: ClsService) {
    super();
  }

  async onModuleInit() {
    await this.$connect();
    // Wrap the models using the keys from your relationMap
    this.wrapModelsWithAudit(Object.keys(this.relationMap));
  }

  private async loadWithRelations(modelName: string, id: string) {
    if (!id) return null;

    const accessor = modelName; // 'woreda', 'ownerFolder', etc.
    const model = (this as any)[accessor];
    
    if (!model) return null;

    // Use the explicit map instead of trying to guess via DMMF
    const include = this.relationMap[modelName];

    try {
      const record = await model.findUnique({
        where: { id },
        ...(include ? { include } : {}),
      });

      return this.sanitizeData(record);
    } catch (err) {
      this.logger.error(`Audit fetch failed for ${modelName}: ${err.message}`);
      return null;
    }
  }

  private wrapModelsWithAudit(modelsToAudit: string[]) {
    modelsToAudit.forEach((modelName) => {
      const model = (this as any)[modelName];
      if (!model) return;

      ['create', 'update', 'delete'].forEach((method) => {
        const original = model[method].bind(model);

        model[method] = async (args: any) => {
          let before: any = null;
          let after: any = null;

          // 1. BEFORE (Update/Delete)
          if (method === 'update' || method === 'delete') {
            const current = await model.findUnique({ where: args.where });
            if (current) before = await this.loadWithRelations(modelName, current.id);
          }

          // 2. ACTION
          const result = await original(args);

          // 3. AFTER (Create/Update)
          if (method !== 'delete' && result?.id) {
            after = await this.loadWithRelations(modelName, result.id);
          }

          // 4. LOG
          try {
            await (this as any).audit.create({
              data: {
                modelName,
                recordId: (result?.id || args?.where?.id || '').toString(),
                action: method.toUpperCase(),
                createdBy: this.cls.get('userId') || null,
                ipAddress: this.cls.get('ipAddress') || null,
                changes: { before, after },
              },
            });
          } catch (err) {
            this.logger.error(`Audit save failed: ${err.message}`);
          }

          return result;
        };
      });
    });
  }

  private sanitizeData(data: any): any {
    if (!data || typeof data !== 'object') return data;
    const clone = Array.isArray(data) ? [...data] : { ...data };
    
    const sensitive = ['password', 'firstPassword', 'hashedRefreshToken'];
    Object.keys(clone).forEach((key) => {
      if (sensitive.includes(key)) delete clone[key];
      else if (clone[key] instanceof Date) clone[key] = clone[key].toISOString();
      else if (clone[key] !== null && typeof clone[key] === 'object') {
        clone[key] = this.sanitizeData(clone[key]);
      }
    });
    return clone;
  }
}