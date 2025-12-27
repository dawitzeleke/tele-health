// src/common/middleware/context.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class ContextMiddleware implements NestMiddleware {
  constructor(private readonly cls: ClsService) {}

  use(req: any, res: any, next: () => void) {
    // 1. Try to get token from parsed cookies OR raw cookie header
    let token = req.cookies?.['Authentication'] || req.cookies?.['token'];

    if (!token && req.headers.cookie) {
      // Manual fallback parser if cookie-parser isn't active yet
      const rawCookies = req.headers.cookie.split(';');
      const cookieMap: Record<string, string> = {};
      rawCookies.forEach(c => {
        const [key, val] = c.trim().split('=');
        cookieMap[key] = val;
      });
      token = cookieMap['Authentication'] || cookieMap['token'];
    }

    if (token) {
      try {
        const decoded: any = jwt.decode(token);
        
        // 2. Extract User ID - Check which key your specific JWT uses!
        const userId = decoded?.id || decoded?.sub || decoded?.userId;
        
        if (userId) {
          this.cls.set('userId', userId);
        }
      } catch (e) {
        // Log error only if needed for debugging
      }
    }

    // 3. Always capture IP
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    this.cls.set('ipAddress', ip);

    next();
  }
}