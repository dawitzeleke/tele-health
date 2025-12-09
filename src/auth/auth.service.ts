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

  async login(phone: string, password: string) {
  // Find user with role and permissions
  const user = await this.prisma.user.findFirst({
    where: { phone },
    include: {
      role: {
        include: {
          permissions: { include: { permission: true } }
        },
      },
      subcity:true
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
    phone: user.phone,
    role: user.role?.name ?? null,
    permissions: userPermissions,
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
    expiresIn: '7d',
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
      name:user.name,
      subcity_id:user.subcityId,
      subcity:user.subcity?.name,
      phone: user.phone,
      role: user.role?.name ?? null,
      permissions: userPermissions,
      firstPassword:user.firstPassword
    },
  };

}

  async refreshTokens(userId: string, refreshToken: string) {
    const accessSecret = this.config.get<string>('JWT_ACCESS_SECRET');
    const refreshSecret = this.config.get<string>('JWT_REFRESH_SECRET');

    if (!accessSecret || !refreshSecret) {
      throw new Error('JWT secrets are not set in env variables');
    }

    // Fetch user with role and permissions
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: {
          include: {
            permissions: { include: { permission: true } },
          },
        },
      },
    });

    if (!user || !user.hashedRefreshToken) {
      throw new UnauthorizedException('No refresh token found');
    }

    // Compare provided refresh token with hashed version in DB
    const matches = await bcrypt.compare(refreshToken, user.hashedRefreshToken);
    if (!matches) throw new UnauthorizedException('Invalid refresh token');

    // Extract permissions
    const userPermissions = user.role
      ? user.role.permissions.map(p => p.permission.name)
      : [];

    // JWT payload includes role and permissions
    const payload = {
      sub: user.id,
      phone: user.phone,
      role: user.role?.name ?? null,
      permissions: userPermissions,
    };

    // Generate new tokens
    const newAccessToken = await this.jwtService.signAsync(payload, {
      secret: accessSecret,
      expiresIn: '15m',
    });

    const newRefreshToken = await this.jwtService.signAsync(payload, {
      secret: refreshSecret,
      expiresIn: '7d',
    });

    // Hash and store new refresh token in DB
    const hashedNewRefreshToken = await bcrypt.hash(newRefreshToken, 10);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { hashedRefreshToken: hashedNewRefreshToken },
    });

    return {
      access_token: newAccessToken,
      refresh_token: newRefreshToken,
    };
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
        name: true,
        phone: true,
        isActive: true,
        createdAt: true,
        firstPassword:true,
        subcityId:true,
        subcity: {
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
      name:user.name,
      subcity_id:user.subcityId,
      subcity:user.subcity?.name,
      phone: user.phone,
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
      name: true,
      phone: true,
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
