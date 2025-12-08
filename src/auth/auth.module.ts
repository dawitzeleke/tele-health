import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtStrategy } from './jwt.strategy';
import { JwtRefreshStrategy } from './jwt-refresh.strategy';
import { PrismaService } from '../prisma/prisma.service';
import { JwtCookieStrategy } from './jwt-cookie.strategy';
@Module({
  imports: [
    PassportModule,
    ConfigModule,
JwtModule.registerAsync({
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: async (config: ConfigService) => {
    const secret = config.get<string>('JWT_ACCESS_SECRET');
    const expiresIn = config.get<string>('JWT_ACCESS_EXPIRES_IN') || '15m';

    if (!secret) throw new Error('JWT_ACCESS_SECRET is not defined');

    return {
      secret,
      signOptions: {
        expiresIn: expiresIn as '15m' | '7d' | number, // ✅ cast to allowed type
      },
    };
  },
}),

  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    PrismaService,
    JwtStrategy,
    JwtRefreshStrategy,
    JwtCookieStrategy
  ],
  exports: [AuthService],
})
export class AuthModule {}
