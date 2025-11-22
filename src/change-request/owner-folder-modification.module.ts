import { Module } from '@nestjs/common';
import { OwnerFolderModificationService } from './owner-folder-modification.service';
import { OwnerFolderModificationController } from './owner-folder-modification.controller';
import { PrismaService } from '../prisma/prisma.service';
import { ObsModule } from 'src/obs/obs.module';
import { OwnerFolderService } from 'src/owner-folder/owner-folder.service';

@Module({
  imports:[ObsModule,OwnerFolderService],
  controllers: [OwnerFolderModificationController],
  providers: [OwnerFolderModificationService, PrismaService],
})
export class OwnerFolderModificationModule {}
