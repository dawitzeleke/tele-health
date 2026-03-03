import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Param,
  Body,
  Req,
  Query,
  UseGuards,
  UseInterceptors,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';
import { PatientsService } from './patients.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { PrismaUserInterceptor } from '../prisma/prisma-user.interceptor';
import { Permissions } from '../auth/permissions.decorator';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Patients')
@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@UseGuards(AuthGuard('jwt-cookie'))
@Controller('patients')
export class PatientsController {
  constructor(private readonly service: PatientsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new Patient' })
  @Permissions('create-patient')
  create(@Body() dto: CreatePatientDto, @Req() req) {
    return this.service.create(dto, req.user);
  }

  @Get()
@ApiOperation({ summary: 'List all Patients' })
@ApiQuery({ name: 'page', required: false })
@ApiQuery({ name: 'limit', required: false })
@ApiQuery({ name: 'search', required: false })
@Permissions('view-patient')
findAll(
  @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  @Query('search') search?: string,
) {
  return this.service.findAll(page, limit, search);
}

  @Get('my-branch')
  @ApiOperation({ summary: 'List all patients in my branch' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'search', required: false })
  @Permissions('view-patient')
  findMyBranchPatients(
    @Req() req,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    
  ) {
    return this.service.findAllByBranch(req.user.branchId, page, limit, search);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Patient by ID' })
  @Permissions('view-patient')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update Patient' })
  @Permissions('update-patient')
  update(@Param('id') id: string, @Body() dto: UpdatePatientDto, @Req() req) {
    return this.service.update(id, dto, req.user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete Patient' })
  @Permissions('delete-patient')
  delete(@Param('id') id: string, @Req() req) {
    return this.service.delete(id, req.user);
  }

  @Put(':id/switch-to-vip')
  @ApiOperation({ summary: 'Switch patient to VIP by creating a user account' })
  @Permissions('switch-to-vip')
  switchToVip(@Param('id') id: string, @Req() req) {
    return this.service.switchToVip(id, req.user);
  }

  @Put(':id/disable-vip')
  @ApiOperation({ summary: 'Disable VIP account for a patient' })
  @Permissions('disable-vip')
  disableVip(@Param('id') id: string) {
    return this.service.disableVip(id);
  }
}