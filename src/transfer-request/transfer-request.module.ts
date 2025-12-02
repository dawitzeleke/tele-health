import { Module, forwardRef } from '@nestjs/common';
import { TransferService } from './transfer-request.service';
import { tranferController } from './transfer-request.controller';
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
  controllers: [tranferController],
  providers: [TransferService, PrismaService],
})
export class TransferModule {}
