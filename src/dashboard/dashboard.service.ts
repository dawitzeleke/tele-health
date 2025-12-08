import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { OwnerFolderStatus, CategoryType } from '@prisma/client';

type StatusKey = keyof typeof OwnerFolderStatus | string;

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  private getStatusKeys(): string[] {
    // runtime list of enum values, e.g. ["CREATED","SUBMITTED","VERIFIED",...]
    return Object.values(OwnerFolderStatus) as string[];
  }

  private makeEmptyStatusCounter(): Record<string, number> {
    const keys = this.getStatusKeys();
    const obj: Record<string, number> = {};
    keys.forEach((k) => (obj[k] = 0));
    return obj;
  }

  /** public entry */
  async getDashboard(userId: string, subcityId?: string, woredaId?: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw new BadRequestException('Invalid user!');
    }

    if (user.subcityId && subcityId) {
      if (user.subcityId != subcityId) {
        throw new BadRequestException('Invalid subcity!');
      }
      if (woredaId) {
        const woreda = await this.prisma.woreda.findUnique({
          where: {
            id: woredaId,
          },
        });

        if (!woreda) {
          throw new BadRequestException('Invalid woreda!');
        }

        if (woreda.subcityId != subcityId) {
          throw new BadRequestException('This !');
        }
      }
    }

    const baseWhere: any = {};
    if (woredaId) baseWhere.woredaId = woredaId;
    else if (subcityId) baseWhere.woreda = { subcityId };

    // fetch folders with category & createdAt
    const folders = await this.prisma.ownerFolder.findMany({
      where: baseWhere,
      include: { documentCategory: true },
    });

    // initialize global aggregates
    const globalStatus = this.makeEmptyStatusCounter();
    let total = 0;

    // root containers for LEGALIZED / UNLEGALIZED
    const resultTemplate = () => ({
      count: 0,
      statuses: this.makeEmptyStatusCounter(),
      categories: {} as Record<
        string,
        { count: number; statuses: Record<string, number> }
      >,
    });

    const legalized = resultTemplate();
    const unlegalized = resultTemplate();

    // per-year aggregation (year -> { count, statuses, byCategoryType -> byCategoryName -> count })
    const perYear: Record<
      string,
      {
        count: number;
        statuses: Record<string, number>;
        byCategoryType: Record<
          string,
          {
            count: number;
            statuses: Record<string, number>;
            categories: Record<string, number>;
          }
        >;
      }
    > = {};

    // iterate and aggregate
    for (const f of folders) {
      total++;
      const status = f.status as string;
      if (globalStatus[status] !== undefined) globalStatus[status]++;

      const cat = f.documentCategory ?? {
        name: 'Unknown',
        categoryType: CategoryType.UNLEGALIZED,
      };
      const catName = cat.name ?? 'Unknown';
      const catType = (cat.categoryType ?? CategoryType.UNLEGALIZED) as string; // "LEGALIZED" | "UNLEGALIZED"

      // choose parent (LEGALIZED/UNLEGALIZED)
      const parent =
        catType === CategoryType.LEGALIZED ? legalized : unlegalized;
      parent.count++;
      if (parent.statuses[status] !== undefined) parent.statuses[status]++;

      // category entry
      if (!parent.categories[catName]) {
        parent.categories[catName] = {
          count: 0,
          statuses: this.makeEmptyStatusCounter(),
        };
      }
      parent.categories[catName].count++;
      if (parent.categories[catName].statuses[status] !== undefined)
        parent.categories[catName].statuses[status]++;

      // per-year
      const year = f.createdAt ? `${f.createdAt.getFullYear()}` : 'unknown';
      if (!perYear[year]) {
        perYear[year] = {
          count: 0,
          statuses: this.makeEmptyStatusCounter(),
          byCategoryType: {},
        };
      }
      perYear[year].count++;
      if (perYear[year].statuses[status] !== undefined)
        perYear[year].statuses[status]++;

      if (!perYear[year].byCategoryType[catType]) {
        perYear[year].byCategoryType[catType] = {
          count: 0,
          statuses: this.makeEmptyStatusCounter(),
          categories: {},
        };
      }
      perYear[year].byCategoryType[catType].count++;
      if (perYear[year].byCategoryType[catType].statuses[status] !== undefined)
        perYear[year].byCategoryType[catType].statuses[status]++;

      if (!perYear[year].byCategoryType[catType].categories[catName])
        perYear[year].byCategoryType[catType].categories[catName] = 0;
      perYear[year].byCategoryType[catType].categories[catName] += 1;
    }

    // convert category maps to arrays (optional) or keep as objects; here I provide objects with counts + statuses
    const finalizeCategories = (
      map: Record<string, { count: number; statuses: Record<string, number> }>,
    ) => {
      // keep as object keyed by categoryName (user requested key:value)
      return map;
    };

    const finalized = {
      total,
      statuses: globalStatus,

      legalized: {
        count: legalized.count,
        statuses: legalized.statuses,
        categories: finalizeCategories(legalized.categories),
      },

      unlegalized: {
        count: unlegalized.count,
        statuses: unlegalized.statuses,
        categories: finalizeCategories(unlegalized.categories),
      },

      ownershipPerYear: perYear, // keys are year strings; each year contains counts, statuses and breakdown by categoryType
    };

    return finalized;
  }
}
