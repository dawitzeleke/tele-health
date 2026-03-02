import { Module } from '@nestjs/common';
import { ConsultancyRequestSectionsService } from './consultancy-request-sections.service';
import { ConsultancyRequestSectionsController } from './consultancy-request-sections.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [ConsultancyRequestSectionsController],
  providers: [ConsultancyRequestSectionsService, PrismaService],
  exports: [ConsultancyRequestSectionsService],
})
export class ConsultancyRequestSectionsModule {}