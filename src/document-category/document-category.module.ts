import { Module } from '@nestjs/common';
import { DocumentCategoryService } from './document-category.service';
import { DocumentCategoryController } from './document-category.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [DocumentCategoryService],
  controllers: [DocumentCategoryController],
  exports: [DocumentCategoryService],
})
export class DocumentCategoryModule {}
