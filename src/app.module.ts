import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from './users/users.module';
import { RolePermissionModule } from './role-permission/role-permission.module';
import { RegionsModule } from './regions/regions.module';
import { HealthcareBranchesModule } from './healthcare-branches/healthcare-branches.module';
import { SpecialistAvailableTimesModule } from './specialist-available-times/specialist-available-times.module';
import { ConsultancyServicesModule } from './consultancy-services/consultancy-services.module';
import { RequestFormConfirmationQuestionsModule } from './request-form-confirmation-questions/request-form-confirmation-questions.module';
import { RequestFormsModule } from './request-forms/request-forms.module';
import { ConsultancyRequestSectionsModule } from './consultancy-request-sections/consultancy-request-sections.module';
import { InvestigationsModule } from './investigations/investigations.module';
import { PatientsModule } from './patients/patients.module';
import { ConsultancyRequestsModule } from './consultancy-requests/consultancy-requests.module';
import { VipRequestsModule } from './vip-requests/vip-requests.module';
import { PCPSpecialistChatModule } from './pcp-specialist-chat/pcp-specialist-chat.module';
import { NotificationModule } from './notification/notification.module';
import { VideoAudioChatModule } from './video-audio-chat/video-audio-chat.module';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { PrismaUserInterceptor } from './prisma/prisma-user.interceptor';
import { PrismaService } from './prisma/prisma.service';
import { ScheduleModule } from '@nestjs/schedule';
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
    UserModule,
    SpecialistAvailableTimesModule,
    RolePermissionModule,
    RegionsModule,
    HealthcareBranchesModule,
    ConsultancyServicesModule,
    
    RequestFormConfirmationQuestionsModule,
    RequestFormsModule,
    ConsultancyRequestSectionsModule,
    InvestigationsModule,
    PatientsModule,
    ConsultancyRequestsModule,
    VipRequestsModule,
    PCPSpecialistChatModule,
    NotificationModule,
    VideoAudioChatModule,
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
