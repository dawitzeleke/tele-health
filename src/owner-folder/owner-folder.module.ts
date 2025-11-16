import { Module } from '@nestjs/common';
import { OwnerFolderService } from './owner-folder.service';
import { OwnerFolderController } from './owner-folder.controller';
import { PrismaService } from '../prisma/prisma.service';
import { ObsModule } from 'src/obs/obs.module';

@Module({
  imports:[ObsModule],
  controllers: [OwnerFolderController],
  providers: [OwnerFolderService, PrismaService],
  exports: [OwnerFolderService],
})
export class OwnerFolderModule {}
