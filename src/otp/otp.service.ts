import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Cron } from '@nestjs/schedule';
import * as bcrypt from 'bcrypt';
import Twilio from 'twilio'; // default import

@Injectable()
export class OtpService {
  private client: Twilio.Twilio;
  private twilioNumber: string;

  constructor(private prisma: PrismaService) {
    this.twilioNumber = process.env.TWILIO_PHONE_NUMBER||"";

    this.client = Twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN,
    );
    
  }

  // -----------------------------
  // REQUEST OTP
  // -----------------------------
  async requestOtp(phone: string) {
    const user = await this.prisma.user.findFirst({ where: { phone } });
    if (!user) throw new NotFoundException('User not found');

    // Rate limit: max 3 OTP per hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const otpCount = await this.prisma.otp.count({
      where: { phone, createdAt: { gte: oneHourAgo } },
    });
    if (otpCount >= 3) throw new BadRequestException('Too many OTP requests. Try later.');

    // Remove old OTPs
    await this.prisma.otp.deleteMany({ where: { phone } });

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 min

    await this.prisma.otp.create({
      data: { phone, code, expiresAt, userId: user.id },
    });

    await this.client.messages.create({
        body: `Your OTP is ${code}`,
        from: this.twilioNumber,
        to: phone,
      });

    return {
      message: 'OTP sent via SMS ( '+code+' )',
      code: code,
    };

  }

  // -----------------------------
  //  VERIFY OTP & RESET PASSWORD
  // -----------------------------

  async verifyOtpAndResetPassword(phone: string, code: string, newPassword: string) {
    const otp = await this.prisma.otp.findFirst({
      where: { phone, code },
      orderBy: { createdAt: 'desc' },
    });

    if (!otp) throw new BadRequestException('Invalid OTP');
    if (otp.expiresAt < new Date()) throw new BadRequestException('OTP expired');

    const user = await this.prisma.user.findFirst({ where: { phone } });
    if (!user) throw new NotFoundException('User not found');

    const hashed = await bcrypt.hash(newPassword, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { password: hashed },
    });

    // Remove OTP after success
    await this.prisma.otp.deleteMany({ where: { phone } });

    return { message: 'Password reset successfully!' };
  }

  // -----------------------------
  // Cron job: clean expired OTPs every hour
  // -----------------------------
  @Cron('0 * * * *')
  async cleanupExpiredOtps() {
    await this.prisma.otp.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
    console.log('Expired OTPs cleaned');
  }



  
  async validateOtp(phone: string, code: string) {
    const otp = await this.prisma.otp.findFirst({
      where: { phone, code },
      orderBy: { createdAt: 'desc' },
    });

    if (!otp) throw new BadRequestException('Invalid OTP');
    if (otp.expiresAt < new Date()) throw new BadRequestException('OTP expired');

    return { valid: true, message: 'OTP verified, proceed to change password.' };
  }




  /*async validateOtp(phone: string, code: string) {

    const user = await this.prisma.user.findFirst({ where: { phone } });
    if (!user) throw new NotFoundException('User not found');

    const otp = await this.prisma.otp.findFirst({
      where: { phone, code },
      orderBy: { createdAt: 'desc' },
    });

    if (!otp) throw new BadRequestException('Invalid OTP');
    if (otp.expiresAt < new Date()) throw new BadRequestException('OTP expired');


    const hashedPassword = await bcrypt.hash(code, 10);

    await this.prisma.user.update({
      where:{
        id:user.id
      },
      data:{
        firstPassword:code,
        password:hashedPassword
      }
    });

    await this.prisma.otp.deleteMany({ where: { phone } });
    

    return { valid: true, message: 'OTP verified, proceed to change password.' };
  }*/
}
