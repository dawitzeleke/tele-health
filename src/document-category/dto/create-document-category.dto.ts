import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsEnum } from 'class-validator';
import { CategoryType } from '@prisma/client';

export class CreateDocumentCategoryDto {
  @ApiProperty({ example: 'Lease, Mideba' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'LEGALIZED or UNLEGALIZED', enum: CategoryType })
  @IsEnum(CategoryType)
  categoryType: CategoryType;


}
