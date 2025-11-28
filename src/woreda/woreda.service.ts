import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWoredaDto } from './dto/create-woreda.dto';
import { UpdateWoredaDto } from './dto/update-woreda.dto';

@Injectable()
export class WoredaService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateWoredaDto,userId:string) {

    const subcity=await this.prisma.subcity.findFirst({
      where:{
        id:dto.subcityId
      }
    });

    if(!subcity)
    {
      throw new NotFoundException(`Invalid subcity selected!`);
    }

    const duplicatedWoreda=await this.prisma.woreda.findFirst({
      where:{
        subcityId:dto.subcityId,
        name:dto.name
      }
    });

    if(duplicatedWoreda)
    {
      throw new NotFoundException(`Duplicated woreda name for this subcity!`);
    }
    
    return this.prisma.woreda.create({
      data: {
        name: dto.name,
        subcityId: dto.subcityId,
        createdById: userId
      },
    });
  }

  async findAll() {
    return this.prisma.woreda.findMany({
      include: {
        subcity: true,
      },
    });
  }

  async findOne(id: string) {
    const woreda = await this.prisma.woreda.findUnique({
      where: { id },
      include: { subcity: true },
    });

    if (!woreda) throw new NotFoundException('Woreda not found');

    return woreda;
  }

  async update(id: string, dto: UpdateWoredaDto,userId:string) {

    const woreda=await this.prisma.woreda.findFirst({
      where:{
        id:id
      }
    });

    if(!woreda)
    {
      throw new NotFoundException(`Invalid woreda selected!`);
    }

    const subcity=await this.prisma.subcity.findFirst({
      where:{
        id:dto.subcityId
      }
    });

    if(!subcity)
    {
      throw new NotFoundException(`Invalid subcity selected!`);
    }

    const duplicatedWoreda=await this.prisma.woreda.findFirst({
      where:{
        subcityId:dto.subcityId,
        name:dto.name,
        NOT:{
          id:id
        }
      }
    });

    if(duplicatedWoreda)
    {
      throw new NotFoundException(`Duplicated woreda name for this subcity!`);
    }
    

    return this.prisma.woreda.update({
      where: { id },
      data: {
        ...dto,updateById:userId
      },
    });
  }

  async delete(id: string) {
    const woreda=await this.prisma.woreda.findFirst({
      where:{
        id:id
      },
      include:{
        OwnerFolder:true
      }
    });

    if(!woreda)
    {
      throw new NotFoundException(`Invalid woreda selected!`);
    }

    if(woreda.OwnerFolder.length >0 )
    {
      throw new NotFoundException(`Some owners are created under this woreda. So we can not delete this woreda!`);
    }

    return this.prisma.woreda.delete({
      where: { id },
    });
  }

  async GetSubcityWoredas(id:string,userId:string)
  {
    const user=await this.prisma.user.findUnique({
      where:{
        id:userId
      }
    });

    if(!user)
    {
       throw new NotFoundException('Invalid request!');
    }


    if(user.subcityId && user.subcityId != id)
    {
       throw new NotFoundException('Invalid request!');
    }
    

    return this.prisma.woreda.findMany({
      where: {
        subcityId: id,

      },
    });
  }
}
