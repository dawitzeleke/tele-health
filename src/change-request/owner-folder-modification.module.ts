import { Module, forwardRef } from '@nestjs/common';
import { OwnerFolderModificationService } from './owner-folder-modification.service';
import { OwnerFolderModificationController } from './owner-folder-modification.controller';
import { PrismaService } from '../prisma/prisma.service';
import { ObsModule } from 'src/obs/obs.module';
import { OwnerFolderModule } from 'src/owner-folder/owner-folder.module';
import { AuthModule } from 'src/auth/auth.module'; // added

@Module({
  imports: [
    ObsModule,
    OwnerFolderModule,
    forwardRef(() => AuthModule), // ensures JwtAuthGuard can resolve AuthService
  ],
  controllers: [OwnerFolderModificationController],
  providers: [OwnerFolderModificationService, PrismaService],
})
export class OwnerFolderModificationModule {}
