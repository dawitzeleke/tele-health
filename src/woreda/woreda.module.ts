import { Module } from '@nestjs/common';
import { WoredaService } from './woreda.service';
import { WoredaController } from './woreda.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [WoredaController],
  providers: [WoredaService, PrismaService],
  exports: [WoredaService],
})
export class WoredaModule {}
