import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDocumentCategoryDto } from './dto/create-document-category.dto';
import { UpdateDocumentCategoryDto } from './dto/update-document-category.dto';

@Injectable()
export class DocumentCategoryService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateDocumentCategoryDto,userId:string) {

    const duplicatedCategory=await this.prisma.documentCategory.findFirst({
      where:{
        name:dto.name,
        categoryType:dto.categoryType
      }
    });

    if(duplicatedCategory)
    {
      throw new BadRequestException(`This document category with this category is already taken!`);
    }

    return this.prisma.documentCategory.create({
      data: {
        name: dto.name,
        categoryType: dto.categoryType,
        createdById: userId
      },
    });
  }

  async findAll() {
    return this.prisma.documentCategory.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const rec = await this.prisma.documentCategory.findUnique({ where: { id } });
    if (!rec) throw new NotFoundException('DocumentCategory not found');
    return rec;
  }

  async update(id: string, dto: UpdateDocumentCategoryDto,userId:string) {

    const category=await this.prisma.documentCategory.findFirst({
      where:{
        id:id
      }
    });

    if(!category)
    {
      throw new NotFoundException(`Invalid document category to update!`);
    }


    const duplicatedCategory=await this.prisma.documentCategory.findFirst({
      where:{
        name:dto.name,
        categoryType:dto.categoryType,
        NOT:{
          id:id
        }
      }
    });

    if(duplicatedCategory)
    {
      throw new BadRequestException(`This document category with this category is already taken!`);
    }


    return this.prisma.documentCategory.update({
      where: { id },
      data: { ...dto,updateById:userId },
    });
  }

  async delete(id: string) {
     const category=await this.prisma.documentCategory.findFirst({
      where:{
        id:id
      },
      include:{
        ownerFolders:true
      }
    });

    if(!category)
    {
      throw new NotFoundException(`Invalid document category to delete!`);
    }

    if(category.ownerFolders.length>0)
    {
      throw new BadRequestException(`There are some owners added with this document category. So you can not delete this document category!`);
    }

    return this.prisma.documentCategory.delete({ where: { id } });
  }
}
