import { BadRequestException, HttpException, Injectable, NotFoundException,HttpStatus } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOwnerDto } from './dto/create-owner.dto';
import { UpdateOwnerDto } from './dto/update-owner.dto';
import { SearchOwnerDto } from './dto/search-owner.dto';
import { OwnerFolderStatus, OwnerIdType } from '@prisma/client';
import { ValidateOwnerId } from './dto/validateOwnerId.dto';
import axios from 'axios';
import { Console } from 'console';
@Injectable()
export class OwnerService {
  constructor(private prisma: PrismaService) {}

  
  private driverAuthUrl = 'http://196.188.240.67/gateway/Ashtesh/auth';
  private driverInfoUrl = 'http://196.188.240.67/getDriverInfo';

  async create(dto: CreateOwnerDto, userId: string) {

   
    const duplicatedOwner=await this.prisma.owner.findFirst({
      where:{
        ownerIdNumber:dto.ownerIdNumber,
        ownerIdType:dto.ownerIdType
      }
    });

    if(duplicatedOwner)
    {
      throw new BadRequestException(`This owner is already registered with this ID and ID type!`);
    }

    return this.prisma.owner.create({
      data: {
        ...dto,
        createdById: userId,
      },
    });
  }

  async findAll(query: SearchOwnerDto) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { faydaId: { contains: query.search, mode: 'insensitive' } },
        { registrationNumber: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.ownerType) {
      where.ownerType = query.ownerType;
    }

    const [items, total] = await Promise.all([
      this.prisma.owner.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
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

  async findOne(id: string) {
    const owner = await this.prisma.owner.findUnique({
      where: { id },
      include: {
        ownerFolders: true,
        previousOwnershipChanges: true,
        newOwnershipChanges: true,
      },
    });

    if (!owner) throw new NotFoundException('Owner not found');

    return owner;
  }

  async update(id: string, dto: CreateOwnerDto, userId: string) {

    const owner=await this.prisma.owner.findFirst({
      where:{
        id:id
      }
    });

    if(!owner)
    {
       throw new NotFoundException(`Invalid owner to update`);
    }

    const approvedOwner=await this.prisma.ownerFolder.findFirst({
      where:{
        ownerId:owner.id,
        status:OwnerFolderStatus.APPROVED
      }
    });

    if(approvedOwner)
    {
      throw new NotFoundException(`This owner have already approved folder!`);
    }


    const duplicatedOwner=await this.prisma.owner.findFirst({
      where:{
        ownerIdNumber:dto.ownerIdNumber,
        ownerIdType:dto.ownerIdType,
        NOT:{
          id:owner.id
        }
      }
    });

    if(duplicatedOwner)
    {
      throw new BadRequestException(`Duplicated owner with this ID and ID type!`);
    }
    

    return this.prisma.owner.update({
        where: { id },
        data: {
          ...dto,
          updateById: userId,
        },
      });
    }

  async delete(id: string) {
    const owner=await this.prisma.owner.findFirst({
      where:{
        id:id
      },
      include:{
        ownerFolders:true
      }
    });

    if(!owner)
    {
       throw new NotFoundException(`Invalid owner to delete`);
    }

    if(owner.ownerFolders.length>0)
    {
       throw new NotFoundException(`There are some ownership created under some woreda for this owner. So you can not delete it!`);
    }

    return this.prisma.owner.delete({ where: { id } });
  }

  async getOwnerDetailByIdType(validateOwnerId:ValidateOwnerId)
  {
    
        
      const { ownerIdType, id, regionCode, licenseGrade } = validateOwnerId;

      if(ownerIdType==OwnerIdType.FAYDA)
      {

      }
      else if(ownerIdType==OwnerIdType.RESIDENCE)
      {

      }
      else if(ownerIdType==OwnerIdType.TIN)
      {
        
      }
      else 
      {
        

        if (!regionCode || !licenseGrade) {
          throw new HttpException(
            'regionCode and licenseGrade are required for DRIVER LICENSE lookup',
            HttpStatus.BAD_REQUEST,
          );
        }


        const username = process.env.DRIVER_LICENSE_API_USERNAME;
        const password = process.env.DRIVER_LICENSE_API_PASSWORD;

        if (!username || !password) {
          throw new HttpException(
            'Driver License API credentials are missing in ENV',
            HttpStatus.INTERNAL_SERVER_ERROR,
          );
        }

        // 1) LOGIN AND GET TOKEN
        let token = null;

        try {
          const loginResponse = await axios.post(
            this.driverAuthUrl,
            {},
            {
              auth: {
                username,
                password,
              },
              validateStatus: () => true, // allow manual handling of errors
            }
          );


          token = loginResponse.headers['authorization'] || loginResponse.headers['Authorization'];

          if (!token) {
            throw new HttpException(
              'Driver License API token missing in response headers',
              HttpStatus.UNAUTHORIZED,
            );
          }

        } catch (error) {
          console.log(error);
          
          throw new HttpException(
            'Driver License API login failed',
            HttpStatus.UNAUTHORIZED,
          );
        }

        // 2) CALL DRIVER INFO ENDPOINT
        try {
          const url = `${this.driverInfoUrl}/${regionCode}/${licenseGrade}/${id}`;

          const driverResponse = await fetch(url, {
            method: 'GET',
            headers: {
              'Authorization': token, // raw token
            },
          });

          if (driverResponse.status === 404) {
            // API returns plaintext message without JSON
            throw new HttpException(
              'No driver with the given License Number was found',
              HttpStatus.NOT_FOUND,
            );
          }

          if (driverResponse.status !== 200) {
            throw new HttpException(
              'Failed to fetch driver information',
              HttpStatus.BAD_GATEWAY,
            );
          }

          const data = await driverResponse.json();

          return data;

        } catch (error) {
          if (error instanceof HttpException) throw error;

          throw new HttpException(
            'Unknown error calling Driver License API',
            HttpStatus.INTERNAL_SERVER_ERROR,
          );
        }
      }

      
  }
  
}
