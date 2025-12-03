import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class OtpService {
  constructor(private prisma: PrismaService) {}

  async requestOtp(phone: string) {
    const user = await this.prisma.user.findFirst({ where: { phone } });

    if (!user) throw new NotFoundException('User not found');

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 min

    await this.prisma.otp.create({
      data: {
        phone,
        code,
        expiresAt,
        userId: user.id,
      },
    });

    // For now: dummy external SMS API (you replace later)
    console.log(`OTP to ${phone}: ${code}`);

    return { message: 'OTP sent successfully (test mode)' };
  }

  async verifyOtpAndResetPassword(phone: string, code: string, newPassword: string) {
    const otp = await this.prisma.otp.findFirst({
      where: { phone, code },
      orderBy: { createdAt: 'desc' },
    });

    if (!otp) throw new BadRequestException('Invalid OTP');

    if (otp.expiresAt < new Date()) {
      throw new BadRequestException('OTP expired');
    }

    const user = await this.prisma.user.findFirst({ where: { phone } });
    if (!user) throw new NotFoundException('User not found');

    const hashed = await bcrypt.hash(newPassword, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { password: hashed },
    });

    return { message: 'Password reset successful' };
  }
}
