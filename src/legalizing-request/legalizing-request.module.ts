import { Module, forwardRef } from '@nestjs/common';
import { LegalizingService } from './legalizing-request.service';
import { legalizingController } from './legalizing-request.controller';
import { PrismaService } from '../prisma/prisma.service';
import { ObsModule } from 'src/obs/obs.module';
import { OwnerFolderModule } from 'src/owner-folder/owner-folder.module';
import { AuthModule } from 'src/auth/auth.module'; // added

@Module({
  imports: [
    ObsModule,
    OwnerFolderModule,
    forwardRef(() => AuthModule), 
  ],
  controllers: [legalizingController],
  providers: [LegalizingService, PrismaService],
})
export class LegalizingModule {}
