// src/title-deed-purpose/title-deed-purpose.service.ts
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTitleDeedPurposeDto } from './dto/create-title-deed-purpose.dto';
import { UpdateTitleDeedPurposeDto } from './dto/update-title-deed-purpose.dto';

@Injectable()
export class TitleDeedPurposeService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateTitleDeedPurposeDto) {
    const duplicated=await this.prisma.titleDeedPurpose.findFirst(
      {
        where:{
          name:dto.name
        }
      }
    );

    if(duplicated)
    {
      return new BadRequestException("Duplicated title deed purpose!");
    }

    return this.prisma.titleDeedPurpose.create({
      data: dto,
    });
  }

  async findAll() {
    
    return this.prisma.titleDeedPurpose.findMany();
  }

  async findOne(id: string) {
    const item = await this.prisma.titleDeedPurpose.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('TitleDeedPurpose not found');
    return item;
  }

  async update(id: string, dto: UpdateTitleDeedPurposeDto) {

    const purpose=await this.prisma.titleDeedPurpose.findFirst({
      where:{
        id:id
      }
    });

    if(!purpose)
    {
     return new BadRequestException("This purpose is not found!");
    }
    

    const duplicated=await this.prisma.titleDeedPurpose.findFirst(
      {
        where:{
          name:dto.name,
          NOT:{
            id:id
          }
        }
      }
    );

    if(duplicated)
    {
     return new BadRequestException("Duplicated  title deed purpose!");
    }
    
    await this.findOne(id); // check if exists

    return this.prisma.titleDeedPurpose.update({
      where: { id },
      data: dto,
    });

  }

  async remove(id: string) {
    await this.findOne(id); // check if exists

    if(await this.prisma.ownerFolder.findFirst({
      where:{
        purposeId:id
      }
    }))
    {
      return new BadRequestException("This purpose is already used in different documents. So you can not delete it!");
    }

    return this.prisma.titleDeedPurpose.delete({ where: { id } });
  }
}
