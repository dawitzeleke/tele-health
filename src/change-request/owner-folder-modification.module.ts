import { Module } from '@nestjs/common';
import { OwnerFolderModificationService } from './owner-folder-modification.service';
import { OwnerFolderModificationController } from './owner-folder-modification.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [OwnerFolderModificationController],
  providers: [OwnerFolderModificationService, PrismaService],
})
export class OwnerFolderModificationModule {}
