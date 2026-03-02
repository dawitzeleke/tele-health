import { Inject, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private config: ConfigService
    
  ) {}

  async login(email: string, password: string) {
  // Find user with role and permissions
  const user = await this.prisma.user.findFirst({
    where: { email },
    include: {
      role: {
        include: {
          permissions: { include: { permission: true } }
        },
      },
      branch:true
    },
  });

  if (!user) throw new UnauthorizedException('Invalid credentials');

  // Check password
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new UnauthorizedException('Invalid credentials');

  // Extract permissions
  const userPermissions = user.role
    ? user.role.permissions.map(p => p.permission.name)
    : [];

  // JWT payload includes role and permissions
  const payload = {
    sub: user.id,
    phoneNumber: user.phoneNumber,
    role: user.role?.name ?? null,
    permissions: userPermissions,
    branchId:user.branchId
  };

  // Ensure JWT secrets exist
  const accessSecret = process.env.JWT_ACCESS_SECRET;
  const refreshSecret = process.env.JWT_REFRESH_SECRET;
  if (!accessSecret || !refreshSecret) {
    throw new Error('JWT secrets not defined');
  }

  // Generate access and refresh tokens
  const accessToken = await this.jwtService.signAsync(payload, {
    secret: accessSecret,
    expiresIn: '15m',
  });

  const refreshToken = await this.jwtService.signAsync(payload, {
    secret: refreshSecret,
    expiresIn: '1d',
  });

  // Hash refresh token for DB
  const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
  await this.prisma.user.update({
    where: { id: user.id },
    data: { hashedRefreshToken },
  });

  return {
    access_token: accessToken,
    refresh_token: refreshToken, // frontend stores this
    user: {
      id: user.id,
      fullName:user.fullName,
      email: user.email,
      branch_id:user.branchId,
      branch:user.branch?.name,
      phoneNumber: user.phoneNumber,
      role: user.role?.name ?? null,
      permissions: userPermissions,
      firstPassword:user.firstPassword
    },
  };

}

  async refreshTokens(userId: string, refreshToken: string) {

  const user = await this.prisma.user.findUnique({
    where: { id: userId },
    include: {
      role: {
        include: {
          permissions: { include: { permission: true } }
        }
      }
    }
  });

  if (!user || !user.hashedRefreshToken) {
    throw new UnauthorizedException('No refresh token found');
  }

  // Verify refresh token
  try {
    await this.jwtService.verifyAsync(refreshToken, {
      secret: process.env.JWT_REFRESH_SECRET, // FIXED
    });
  } catch (error) {
    console.error(error);
    throw new UnauthorizedException('Refresh token expired or invalid');
  }

  // Compare hashed value
  const matches = await bcrypt.compare(refreshToken, user.hashedRefreshToken);
  if (!matches) throw new UnauthorizedException('Invalid refresh token');

  const userPermissions = user.role
    ? user.role.permissions.map((p) => p.permission.name)
    : [];

  const payload = {
    sub: user.id,
    phoneNumber: user.phoneNumber,
    email: user.email,
    role: user.role?.name ?? null,
    permissions: userPermissions,
    branchId:user.branchId
  };

  // Generate new tokens
  const newAccessToken = await this.jwtService.signAsync(payload, {
    secret: process.env.JWT_ACCESS_SECRET, // FIXED
    expiresIn: '15m',
  });

  const newRefreshToken = await this.jwtService.signAsync(payload, {
    secret: process.env.JWT_REFRESH_SECRET, // FIXED
    expiresIn: '1d',
  });

  // Rotate
  const hashedNewRefreshToken = await bcrypt.hash(newRefreshToken, 10);
  await this.prisma.user.update({
    where: { id: user.id },
    data: { hashedRefreshToken: hashedNewRefreshToken },
  });

  return { access_token: newAccessToken, refresh_token: newRefreshToken };
}



  async logout(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { hashedRefreshToken: null },
    });

   
    return { message: 'Logged out' };
  }


  async getMyProfile(userId: string) {

    
    const user= await this.prisma.user.findFirst({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        phoneNumber: true,
        isActive: true,
        createdAt: true,
        firstPassword:true,
        branchId:true,
        branch: {
          select: {
            id: true,
            name: true,     // subcityName
          }
        },
        role: {
          include: {
            permissions: {
              include: { permission: true }
            }
          }
        }
      }
    });

    if(!user)
    {
      return new NotFoundException("You are not exist on this system!");
    }

    const userPermissions = user.role
    ? user.role.permissions.map(p => p.permission.name)
    : [];


    return {
      id: user.id,
      fullName:user.fullName,
      branchId:user.branchId,
      subcity:user.branch?.name,
      phoneNumber: user.phoneNumber,
      role: user.role?.name ?? null,
      permissions: userPermissions,
      firstPassword:user.firstPassword
    };



  }






   async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
    changedById?: string, // optional, e.g., admin changing password
  ) {
    const user = await this.prisma.user.findUnique({ where: { id: userId },select: {
      id: true,
      fullName: true,
      phoneNumber: true,
      password: true, // must include password
      // any other fields needed
    } });
    
    if (!user) throw new NotFoundException('User not found');

    // Validate current password if user is changing own password
    if (!changedById) {
      const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isPasswordValid) throw new UnauthorizedException('Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    return this.prisma.user.update({
        where: { id: userId },
        data: {
          password: hashedPassword,
          firstPassword: null
        },
      });
    }



}
