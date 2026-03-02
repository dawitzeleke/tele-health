import { Module } from '@nestjs/common';
import { RequestFormsService } from './request-forms.service';
import { RequestFormsController } from './request-forms.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [RequestFormsController],
  providers: [RequestFormsService, PrismaService],
  exports: [RequestFormsService],
})
export class RequestFormsModule {}