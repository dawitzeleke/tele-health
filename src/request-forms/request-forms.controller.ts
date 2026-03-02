import {
  Controller,
  Get,
  Param,
  Body,
  Req,
  UseGuards,
  UseInterceptors,
  Post,
  Put,
  Patch,
  Delete,
} from '@nestjs/common';
import { RequestFormsService } from './request-forms.service';
import { CreateRequestFormDto } from './dto/create-request-form.dto';
import { UpdateRequestFormDto } from './dto/update-request-form.dto';
import { UpdateOptionStatusDto } from './dto/update-option-status.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PrismaUserInterceptor } from '../prisma/prisma-user.interceptor';
import { Permissions } from '../auth/permissions.decorator';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Request Forms')
@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@UseGuards(AuthGuard('jwt-cookie'))
@Controller('request-forms')
export class RequestFormsController {
  constructor(private readonly service: RequestFormsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new Request Form' })
  @Permissions('create-request-form')
  create(@Body() dto: CreateRequestFormDto, @Req() req) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List all Request Forms' })
  @Permissions('view-request-form')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Request Form by ID' })
  @Permissions('view-request-form')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update Request Form' })
  @Permissions('update-request-form')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateRequestFormDto,
    @Req() req,
  ) {
    return this.service.update(id, dto, req.user.id);
  }

  @Patch('options/:optionId/status')
  @ApiOperation({ summary: 'Update Request Form Option Status' })
  @Permissions('update-request-form')
  updateOptionStatus(
    @Param('optionId') optionId: string,
    @Body() dto: UpdateOptionStatusDto,
    @Req() req,
  ) {
    return this.service.updateOptionStatus(optionId, dto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete Request Form' })
  @Permissions('delete-request-form')
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}