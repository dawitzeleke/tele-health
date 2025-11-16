import { Module } from '@nestjs/common';
import { SubcityService } from './subcity.service';
import { SubcityController } from './subcity.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [SubcityController],
  providers: [SubcityService],
})
export class SubcityModule {}
