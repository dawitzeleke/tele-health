import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { RequestFormConfirmationQuestionsService } from './request-form-confirmation-questions.service';
import { CreateRequestFormConfirmationQuestionDto } from './dto/create-request-form-confirmation-question.dto';
import { UpdateRequestFormConfirmationQuestionDto } from './dto/update-request-form-confirmation-question.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PrismaUserInterceptor } from '../prisma/prisma-user.interceptor';
import { Permissions } from '../auth/permissions.decorator';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Request Form Confirmation Questions')
@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@UseGuards(AuthGuard('jwt-cookie'))
@Controller('request-form-confirmation-questions')
export class RequestFormConfirmationQuestionsController {
  constructor(private readonly service: RequestFormConfirmationQuestionsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new Request Form Confirmation Question' })
  @Permissions('create-request-form-confirmation-question')
  create(@Body() dto: CreateRequestFormConfirmationQuestionDto, @Req() req) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List all Request Form Confirmation Questions' })
  @Permissions('view-request-form-confirmation-question')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Request Form Confirmation Question by ID' })
  @Permissions('view-request-form-confirmation-question')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update Request Form Confirmation Question' })
  @Permissions('update-request-form-confirmation-question')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateRequestFormConfirmationQuestionDto,
    @Req() req,
  ) {
    return this.service.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete Request Form Confirmation Question' })
  @Permissions('delete-request-form-confirmation-question')
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}