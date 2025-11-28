import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSubcityDto } from './dto/create-subcity.dto';
import { UpdateSubcityDto } from './dto/update-subcity.dto';

@Injectable()
export class SubcityService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateSubcityDto,userId:string) {

    const duplicateSubcity=await this.prisma.subcity.findFirst({
      where:{
        name:dto.name
      }
    });

    if(duplicateSubcity)
    {
      throw new BadRequestException(`This subcity name is already taken!`);
    }



    return this.prisma.subcity.create({
      data: {
        name: dto.name,
        createdById: userId
      },
    });
  }

  async findAll(userId:string) {

    const user=await this.prisma.user.findUnique({
      where:{
        id:userId
      }
    });

    if(!user)
    {
      throw new NotFoundException('Invalid request!');
    }

    if(user.subcityId)
    {
      return this.prisma.subcity.findMany({
        where:{id:user.subcityId},
        include: { woredas: true },
      });
    }
    
    return this.prisma.subcity.findMany({
      include: { woredas: true },
    });

  }

  async findOne(id: string) {
    const record = await this.prisma.subcity.findUnique({
      where: { id },
      include: { woredas: true },
    });

    if (!record) throw new NotFoundException('Subcity not found');
    return record;
  }

  async update(id: string, dto: UpdateSubcityDto,userId:string) {

    
    const duplicateSubcity=await this.prisma.subcity.findFirst({
      where:{
        name:dto.name,
        NOT:{
          id:id
        }
      }
    });

    if(duplicateSubcity)
    {
      throw new BadRequestException(`This subcity name is already taken!`);
    }


    const subcity=await this.prisma.subcity.findFirst({
      where:{
        id:id
      }
    });

    if(!subcity)
    {
      throw new NotFoundException(`Invalid subcity selected!`);
    }

    if(subcity.name==dto.name)
    {
      return subcity;
    }

    return this.prisma.subcity.update({
      where: { id },
      data: {
        ...dto,updateById:userId
      },
    });

  }

  async delete(id: string) {

    const subcity=await this.prisma.subcity.findFirst({
      where:{
        id:id
      },
      include:{
        woredas:true
      }
    });

    if(!subcity)
    {
      throw new NotFoundException(`Invalid subcity selected!`);
    }

    if(subcity.woredas.length>0)
    {
      throw new BadRequestException(`There is some woreda under this subcity. So you can not delete this subcity!`);
    }

    return this.prisma.subcity.delete({
      where: { id },
    });
  }
}
