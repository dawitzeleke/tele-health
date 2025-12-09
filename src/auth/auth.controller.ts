import { Controller, Post, Body, Req, UseGuards, UnauthorizedException, Get, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiBody } from '@nestjs/swagger';
import { AuthChangePasswordDto, LoginDto } from './dto/login.dto';
import type { Response } from 'express';
import { JwtCookieGuard } from './jwt-cookie.guard';
interface AuthenticatedRequest extends Request {
  user: { id: string; user_name: string };
}

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: 'Login with your phone number and password' })
  @Post('login')
  @ApiBody({ type: LoginDto })
  async login(
    @Body() body: LoginDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const result = await this.authService.login(body.phone, body.password);

    res.cookie('access_token', result.access_token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: false,
      maxAge: 1000 * 60 * 15,
    });

    res.cookie('refresh_token', result.refresh_token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: false,
      maxAge: 1000 * 60 * 60 * 24 * 7,
    });

    return {"message":"You are logged in successfully!"};
  }

  @ApiOperation({ summary: 'Refresh access token using refresh token' })
  @ApiBody({ schema: { type: 'object', properties: { refreshToken: { type: 'string' } }, required: ['refreshToken'] } })
  @UseGuards(AuthGuard('jwt-cookie'))
  @Post('refresh')
  async refresh(
    @Req() req,
    @Res({ passthrough: true }) res: Response
  ) {
    const refreshToken = req.cookies['refresh_token'];
    const userId = req.user?.sub;

    const tokens = await this.authService.refreshTokens(userId, refreshToken);

    res.cookie('access_token', tokens.access_token, {
      httpOnly: true,
      secure: false,
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000,
    });

    res.cookie('refresh_token', tokens.refresh_token, {
      httpOnly: true,
      secure: false,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return { success: true };
  }

  @ApiBearerAuth('JWT')
  @UseGuards(AuthGuard('jwt-cookie'))
  @Post('logout')
  async logout(
    @Req() req,
    @Res({ passthrough: true }) res: Response
  ) {
    await this.authService.logout(req.user.id);

    res.clearCookie('access_token');
    res.clearCookie('refresh_token');

    return { message: 'Logged out' };
  }

  @ApiBearerAuth('JWT')
  @UseGuards(AuthGuard('jwt-cookie'))
  @Get('myProfile')
  async getMyProfile(@Req() req) {
    return this.authService.getMyProfile(req.user.id);
  }

  @ApiBearerAuth('JWT')
  @UseGuards(AuthGuard('jwt-cookie'))
  @Post('change-password')
  async changePassword(
    @Req() req: AuthenticatedRequest,
    @Body() body: AuthChangePasswordDto
  ) {
    return this.authService.changePassword(
      req.user.id,
      body.currentPassword,
      body.newPassword
    );
  }

}
