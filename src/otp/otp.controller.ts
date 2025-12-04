import { Controller, Post, Body } from '@nestjs/common';
import { OtpService } from './otp.service';
import { RequestOtpDto } from './dto/request-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ValidateOtpDto } from './dto/validateOtp.dto';

@ApiTags('OTP')
@Controller('otp')
export class OtpController {
  constructor(private otpService: OtpService) {}

  @Post('request')
  @ApiOperation({ summary: 'Request OTP for password reset' })
  requestOtp(@Body() dto: RequestOtpDto) {
    return this.otpService.requestOtp(dto.phone);
  }

  @Post('validate')
  @ApiOperation({ summary: 'Validate OTP only (before showing change password page)' })
  validateOtp(@Body() dto: ValidateOtpDto) {
    return this.otpService.validateOtp(dto.phone, dto.code);
  }

  /*@Post('verify')
  @ApiOperation({ summary: 'Verify OTP and reset password' })
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.otpService.verifyOtpAndResetPassword(
      dto.phone,
      dto.code,
      dto.newPassword,
    );
  }*/

 

}
