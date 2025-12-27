// src/common/interceptors/audit.interceptor.ts
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import { Observable } from 'rxjs';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly cls: ClsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    
    // In NestJS, after the Guard runs, the user is usually in request.user
    const user = request.user;
    const userId = user?.id || user?.sub || user?.userId;

    if (userId) {
      this.cls.set('userId', userId);
    }

    // Also set IP here just in case
    const ip = request.headers['x-forwarded-for'] || request.socket.remoteAddress;
    this.cls.set('ipAddress', ip);

    return next.handle();
  }
}