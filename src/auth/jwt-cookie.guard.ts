// src/auth/jwt-cookie.guard.ts
import { AuthGuard } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';

@Injectable()
export class JwtCookieGuard extends AuthGuard('jwt') {} // 'jwt' will resolve to your custom strategy
