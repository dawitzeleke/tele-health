import { Module } from '@nestjs/common';
import { ExternalApiController } from './external-api.controller';
import { ExternalApiService } from './external-api.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { ApiKeyGuard } from './guards/api-key.guard';
import { ObsService } from 'src/obs/obs.service';
import { ConfigModule } from '@nestjs/config';


@Module({
imports: [ConfigModule],
controllers: [ExternalApiController],
providers: [ExternalApiService, PrismaService, ObsService, ApiKeyGuard],
})
export class ExternalApiModule {}