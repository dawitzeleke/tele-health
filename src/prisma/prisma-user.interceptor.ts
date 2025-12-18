import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Scope } from '@nestjs/common';
import { Observable } from 'rxjs';
import { PrismaService } from './prisma.service';

@Injectable({ scope: Scope.REQUEST }) // ✅ important
export class PrismaUserInterceptor implements NestInterceptor {
  constructor(private prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    if (req.user?.id) {
      this.prisma.userId = req.user.id; // now PrismaService is defined
    } else {
      console.warn('PrismaUserInterceptor: no req.user found');
    }

    this.prisma.ipAddress =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
      req.ip ||
      req.socket?.remoteAddress ||
      null;

    return next.handle();
  }
}
