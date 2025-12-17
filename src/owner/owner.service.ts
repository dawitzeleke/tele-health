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
        { ownerIdNumber: { contains: query.search, mode: 'insensitive' } },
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

  async getOwnerDetailByIdType(validateOwnerId: ValidateOwnerId) {
    const { ownerIdType, id, regionCode, licenseGrade } = validateOwnerId;

    if (ownerIdType === OwnerIdType.FAYDA) {
      return {name:this.generateRandomHabeshaName()};
    } else if (ownerIdType === OwnerIdType.RESIDENCE) {
      return {name:this.generateRandomHabeshaName()};
    } else if (ownerIdType === OwnerIdType.TIN) {
      const url = `http://196.188.240.67/gateway/mor/tax_payerInfo?tin=${id}`;


    try {
      const response = await axios.get(url, { validateStatus: () => true });

      if (response.status !== 200) {
      const data: any = response.data; // cast to any
      const message = data?.message || 'Failed to fetch TIN info';
      throw new HttpException(message, response.status);
    }
      const details = (response.data as any)?.taxPayerDetails;
      if (!details) {
        throw new HttpException('Taxpayer details not found', 404);
      }


      const firstName = details.FIRST_NAME?.trim() || '';
      const middleName = details.MIDDLE_NAME?.trim() || '';
      const lastName =
        details.LAST_NAME && details.LAST_NAME !== '--'
          ? details.LAST_NAME.trim()
          : '';

      const name = [firstName, middleName, lastName].filter(Boolean).join(' ');

      return { name };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to fetch TIN info';
      throw new HttpException(message, HttpStatus.INTERNAL_SERVER_ERROR);
    }


    } else {
      if (!regionCode || !licenseGrade) {
        throw new HttpException(
          'regionCode and licenseGrade are required for DRIVER LICENSE lookup',
          HttpStatus.BAD_REQUEST,
        );
      }

      return this.getDriverInfo(id,regionCode,licenseGrade);
    }
  }


  async searchDriverByName(
    firstName: string,
    fatherName: string,
    grandName: string,
  ) {
    const token = await this.authenticateDriverApi();

    const url = `http://196.188.240.67/gateway/Ashtesh/getDriverList/${firstName}/${fatherName}/${grandName}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        token,
      },
    });

    if (!response.ok) {
      throw new HttpException(
        'Failed to search driver',
        HttpStatus.BAD_GATEWAY,
      );
    }

    return response.json();
  }



  async getDriverInfo(
    id: string,
    regionCode: string,
    licenseGrade: string,
  ) {
    

    try {
      // 1️⃣ Authenticate and get token
      const token = await this.authenticateDriverApi();

      // 2️⃣ Call Driver Info API
      const url = `http://196.188.240.67/gateway/Ashtesh/getDriverInfo/${regionCode}/${licenseGrade}/${id}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          token: token,
        },
      });

      if (response.status === 404) {
        throw new HttpException(
          'No driver with the given License Number was found',
          HttpStatus.NOT_FOUND,
        );
      }

      if (!response.ok) {
        throw new HttpException(
          'Failed to fetch driver information',
          HttpStatus.BAD_GATEWAY,
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof HttpException) throw error;

      console.error(error);
      throw new HttpException(
        'Unknown error calling Driver License API',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }




  private async authenticateDriverApi(): Promise<string> {
    const username = process.env.DRIVER_LICENSE_API_USERNAME || 'Tester';
    const password = process.env.DRIVER_LICENSE_API_PASSWORD || 'P@55w0rd1';

    const authHeader = `Basic ${Buffer.from(
      `${username}:${password}`,
    ).toString('base64')}`;

    const response = await fetch(
      'http://196.188.240.67/gateway/Ashtesh/auth',
      {
        method: 'POST',
        headers: {
          Authorization: authHeader,
        },
      },
    );

    if (!response.ok) {
      throw new HttpException(
        'Driver License authentication failed',
        HttpStatus.BAD_GATEWAY,
      );
    }

    // 🔑 Token is returned in response headers
    const token = response.headers.get('token');

    if (!token) {
      throw new HttpException(
        'Authentication token not found in response header',
        HttpStatus.BAD_GATEWAY,
      );
    }

    return token;
  }


    

  generateRandomHabeshaName(): string {
    const maleNames = [
      'Abel', 'Amanuel', 'Biniyam', 'Brook', 'Daniel', 'Dawit', 'Eyob',
      'Fitsum', 'Getachew', 'Henok', 'Kalkidan', 'Lidetu', 'Mikias',
      'Nahom', 'Samuel', 'Surafel', 'Temesgen', 'Yonatan', 'Yosef'
    ];

    const femaleNames = [
      'Abigel', 'Aster', 'Bilen', 'Dagmawit', 'Eden', 'Eleni', 'Hanna',
      'Kidist', 'Lily', 'Mahi', 'Mekdelawit', 'Mimi', 'Rahel', 'Saba',
      'Sara', 'Selam', 'Tirhas', 'Tsion', 'Yodit'
    ];

    // First name can be girl or boy
    const firstNames = [...maleNames, ...femaleNames];

    // Middle and last name must be male (father / grandfather)
    const random = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

    const firstName = random(firstNames);
    const middleName = random(maleNames);
    const lastName = random(maleNames);

    return `${firstName} ${middleName} ${lastName}`;
  }


  
}
