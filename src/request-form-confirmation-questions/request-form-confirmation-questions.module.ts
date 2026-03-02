import { Module } from '@nestjs/common';
import { RequestFormConfirmationQuestionsService } from './request-form-confirmation-questions.service';
import { RequestFormConfirmationQuestionsController } from './request-form-confirmation-questions.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [RequestFormConfirmationQuestionsController],
  providers: [RequestFormConfirmationQuestionsService, PrismaService],
  exports: [RequestFormConfirmationQuestionsService],
})
export class RequestFormConfirmationQuestionsModule {}