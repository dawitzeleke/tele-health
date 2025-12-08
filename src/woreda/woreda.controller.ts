import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  UseInterceptors,
  Req,
} from '@nestjs/common';
import { WoredaService } from './woreda.service';
import { CreateWoredaDto } from './dto/create-woreda.dto';
import { UpdateWoredaDto } from './dto/update-woreda.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PrismaUserInterceptor } from 'src/prisma/prisma-user.interceptor';
import { Permissions } from 'src/auth/permissions.decorator';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Woreda')
@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@UseGuards(AuthGuard('jwt-cookie'))
@Controller('woreda')
export class WoredaController {
  constructor(private readonly service: WoredaService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new Woreda' })
  @Permissions('create-woreda')
  create(@Body() dto: CreateWoredaDto, @Req() req) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List all Woredas' })
  @Permissions('view-woreda')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Woreda by ID' })
  @Permissions('view-woreda')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update Woreda' })
  @Permissions('update-woreda')
  update(@Param('id') id: string, @Body() dto: UpdateWoredaDto,@Req() req) {
    return this.service.update(id, dto,req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete Woreda' })
  @Permissions('delete-woreda')
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }

  @Get('GetSubcityWoredas/:id')
  @ApiOperation({ summary: 'Get subcity woredas' })
  @Permissions('delete-woreda')
  GetSubcityWoredas(@Param('id') id: string,@Req() req) {
    return this.service.GetSubcityWoredas(id, req.user.id);
  }
}
