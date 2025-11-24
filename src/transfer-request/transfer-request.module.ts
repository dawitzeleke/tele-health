import { Module } from '@nestjs/common';
import { TransferService } from './transfer-request.service';
import { tranferController } from './transfer-request.controller';
import { PrismaService } from '../prisma/prisma.service';
import { ObsModule } from 'src/obs/obs.module';
import { OwnerFolderService } from 'src/owner-folder/owner-folder.service';
import { OwnerFolderModule } from 'src/owner-folder/owner-folder.module';

@Module({
  imports:[ObsModule,OwnerFolderModule],
  controllers: [tranferController],
  providers: [TransferService, PrismaService],
})
export class OwnerFolderModificationModule {}
