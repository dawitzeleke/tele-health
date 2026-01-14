import { BadRequestException, HttpException, Injectable, NotFoundException,HttpStatus } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOwnerDto } from './dto/create-owner.dto';
import { UpdateOwnerDto } from './dto/update-owner.dto';
import { SearchOwnerDto } from './dto/search-owner.dto';
import { OwnerFolderStatus, OwnerIdType } from '@prisma/client';
import { ValidateOwnerId } from './dto/validateOwnerId.dto';
import axios from 'axios';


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

    if (ownerIdType === OwnerIdType.FAYDA) 
    {
      return {name:this.generateRandomHabeshaName()};
    } 
    else if (ownerIdType === OwnerIdType.RESIDENCE) 
    {
      return {name:this.generateRandomHabeshaName()};
    } 
    else if (ownerIdType === OwnerIdType.TIN) 
    {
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
        const lastName = details.LAST_NAME.trim().replace(/-+$/, '');          

        let name = [firstName, middleName, lastName].filter(Boolean).join(' ');

        if(!name || name=="")
        {
          name=details.REGIST_NAME;
        }

        return { name };
        
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Failed to fetch TIN info';
        throw new HttpException(message, HttpStatus.INTERNAL_SERVER_ERROR);
      }


    } 
    else 
    {
      if (!regionCode || !licenseGrade) {
        throw new HttpException(
          'regionCode and licenseGrade are required for DRIVER LICENSE lookup',
          HttpStatus.BAD_REQUEST,
        );
      }

      return this.getDriverInfo(id,regionCode,licenseGrade);
    }
  }



  async getDriverInfo(
    id: string,
    regionCode: string,
    licenseGrade: string,
  ) {
    try {
      // 1️⃣ Authenticate (get token + cookie)
      const { token, cookie } = await this.authenticateDriverApi();

      // 2️⃣ Call Driver Info API
      const url = `http://196.188.240.67/gateway/Ashtesh/getDriverInfo/${regionCode}/${licenseGrade}/${id}`;


      const response = await fetch(url, {
        method: 'GET',
        headers: {
          token: token, // 🔑 MUST be Authorization
          Cookie: "ASP.NET_SessionId=pqt1wnqnhoz2y1mz1og0imf5",       // 🍪 MUST include session cookie
          Accept: '*/*',
        },
      });

      if (response.status === 404) {
        throw new HttpException(
          'No driver with the given License Number was found',
          HttpStatus.NOT_FOUND,
        );
      }

      if (!response.ok) {
        const text = await response.text();
        console.error('Driver API error:', response.status, text);

        throw new HttpException(
          'Failed to fetch driver information',
          HttpStatus.BAD_GATEWAY,
        );
      }

       const data=await response.json();
       const driver = data[0];

      const fullName = (
        driver.FirstNameEnglish ||
        driver.FatherNameEnglish ||
        driver.GrandNameEnglish
      )
      ? [
          driver.FirstNameEnglish,
          driver.FatherNameEnglish,
          driver.GrandNameEnglish,
        ]
          .filter(Boolean)
          .join(' ')
      : [
          driver.FirstName,
          driver.FatherName,
          driver.GrandName,
        ]
          .filter(Boolean)
          .join(' ');
        
      return {name:fullName};


    } catch (error) {
      if (error instanceof HttpException) throw error;

      console.error(error);
      throw new HttpException(
        'Unknown error calling Driver License API',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }



  private async authenticateDriverApi(): Promise<{
      token: string;
      cookie: string;
    }> 
  {
    const username = 'Tester';
    const password = 'P@55w0rd';

    const basicAuth = Buffer
      .from(`${username}:${password}`)
      .toString('base64');

    const response = await axios.post(
      'http://196.188.240.67/gateway/Ashtesh/auth',
      null,
      {
        timeout: 15000,
        headers: {
          Authorization: `Basic ${basicAuth}`,
          Accept: '*/*',
          Connection: 'keep-alive',
        },
        validateStatus: () => true,
      },
    );

    if (response.status !== 200) {
      console.error('AUTH ERROR:', response.status, response.data);
      throw new HttpException(
        'Driver License authentication failed',
        HttpStatus.BAD_GATEWAY,
      );
    }

    // 🔑 Extract token
    const token =
      response.headers['token'] ||
      response.headers['authorization'];

    // 🍪 Extract ASP.NET session cookie
    const setCookie = response.headers['set-cookie'];

    if (!token) {
      throw new HttpException(
        'Authentication token not found in response header',
        HttpStatus.BAD_GATEWAY,
      );
    }

    if (!setCookie || !setCookie.length) {
      throw new HttpException(
        'Session cookie not returned by API',
        HttpStatus.BAD_GATEWAY,
      );
    }

    return {
      token,
      cookie: setCookie[0], // ASP.NET_SessionId=...
    };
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
