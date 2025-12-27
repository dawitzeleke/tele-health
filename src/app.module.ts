import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from './users/users.module';
import { RolePermissionModule } from './role-permission/role-permission.module';
import { SubcityModule } from './subcity/subcity.module';
import { WoredaModule } from './woreda/woreda.module';
import { DocumentCategoryModule } from './document-category/document-category.module';
import { OwnerModule } from './owner/owner.module';
import { OwnerFolderModule } from './owner-folder/owner-folder.module';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { PrismaUserInterceptor } from './prisma/prisma-user.interceptor';
import { PrismaService } from './prisma/prisma.service';
import { OwnerFolderModificationModule } from './change-request/owner-folder-modification.module';
import { TransferModule } from './transfer-request/transfer-request.module';
import { OtpModule } from './otp/otp.module';
import { ScheduleModule } from '@nestjs/schedule';
import { DashboardModule } from './dashboard/dashboard.module';
import { TitleDeedPurposeModule } from './title-deed-purpose/title-deed-purpose.module';
import { ExternalApiModule } from './external-api/external-api.module';
import { LegalizingModule } from './legalizing-request/legalizing-request.module';
import { AuditModule } from './audit/audit.module';
import { ClsModule, ClsService } from 'nestjs-cls';
import { ContextMiddleware } from './src/common/middleware/context.middleware';
import { AuditInterceptor } from './src/common/middleware/src/common/interceptors/audit.interceptor';
@Module({
  imports: [ClsModule.forRoot({
      global: true,
      middleware: { 
        mount: true, // This automatically sets up the CLS context for every request
      },
    }),ConfigModule.forRoot({
      isGlobal: true, // makes process.env accessible anywhere
    }),
    ScheduleModule.forRoot(),
    AuthModule,
    OtpModule,
    UserModule,
    RolePermissionModule,
    SubcityModule,
    WoredaModule,
    DocumentCategoryModule,
    TitleDeedPurposeModule,
    OwnerModule,
    OwnerFolderModule,
    TransferModule,
    OwnerFolderModificationModule,
    LegalizingModule,
    DashboardModule,
    ExternalApiModule,
    AuditModule
    
  ],
  controllers: [AppController],
  providers: [AppService,
    PrismaService,
    {
      provide: APP_INTERCEPTOR,
      useClass: PrismaUserInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    }
  ]
 
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ContextMiddleware)
      // Ensure this runs for all routes
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
