import { Controller, Post, Get, Put, Delete, Param, Body, UseGuards, Req, UseInterceptors } from '@nestjs/common';
import { DocumentCategoryService } from './document-category.service';
import { CreateDocumentCategoryDto } from './dto/create-document-category.dto';
import { UpdateDocumentCategoryDto } from './dto/update-document-category.dto';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Permissions } from 'src/auth/permissions.decorator';
import { PrismaUserInterceptor } from 'src/prisma/prisma-user.interceptor';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('DocumentCategory')
@ApiBearerAuth('JWT')
@UseInterceptors(PrismaUserInterceptor)
@UseGuards(AuthGuard('jwt-cookie'))
@Controller('document-category')
export class DocumentCategoryController {
  constructor(private readonly service: DocumentCategoryService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new document category' })
  @Permissions('create-document-category')
  create(@Body() dto: CreateDocumentCategoryDto, @Req() req) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List document categories' })
  @Permissions('view-document-category')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get document category by id' })
  @Permissions('view-document-category')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a document category' })
  @Permissions('update-document-category')
  update(@Param('id') id: string, @Body() dto: UpdateDocumentCategoryDto, @Req() req) {
    return this.service.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a document category' })
  @Permissions('delete-document-category')
  delete(@Param('id') id: string) {
    return this.service.delete(id);
  }
}
