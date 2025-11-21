import { Module } from '@nestjs/common';
import { OwnerFolderModificationService } from './owner-folder-modification.service';
import { OwnerFolderModificationController } from './owner-folder-modification.controller';
import { PrismaService } from '../prisma/prisma.service';
import { ObsModule } from 'src/obs/obs.module';

@Module({
  imports:[ObsModule],
  controllers: [OwnerFolderModificationController],
  providers: [OwnerFolderModificationService, PrismaService],
})
export class OwnerFolderModificationModule {}
