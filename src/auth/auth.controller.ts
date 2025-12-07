import { Controller, Post, Body, Req, UseGuards, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiBody } from '@nestjs/swagger';
import { AuthChangePasswordDto, LoginDto } from './dto/login.dto';
import { JwtRefreshGuard } from './jwt-refresh.guard';
import { JwtAuthGuard } from './jwt-auth.guard';

interface AuthenticatedRequest extends Request {
  user: { id: string; user_name: string };
}

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: 'Login with your phone number and password' })
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto.phone, loginDto.password);
  }

  @ApiOperation({ summary: 'Refresh access token using refresh token' })
  @ApiBody({ schema: { type: 'object', properties: { refreshToken: { type: 'string' } }, required: ['refreshToken'] } })
  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  async refresh(@Body('refreshToken') refreshToken: string, @Req() req) {
    return this.authService.refreshTokens(req.user.id, refreshToken);
  }

  @ApiBearerAuth('JWT')
  @UseGuards(AuthGuard('jwt'))
  @Post('logout')
  async logout(@Req() req) {
    const authHeader = req.headers['authorization']; // "Bearer eyJhbGciOi..."
    const accessToken = authHeader?.split(' ')[1];   // extract token

    return this.authService.logout(req.user.id, accessToken);
  }

  @ApiBearerAuth('JWT')
  @UseGuards(AuthGuard('jwt'))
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
