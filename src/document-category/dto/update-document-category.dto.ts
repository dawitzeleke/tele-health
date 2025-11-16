
import { ApiProperty } from '@nestjs/swagger';
import { CategoryType } from '@prisma/client';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';

export class UpdateDocumentCategoryDto  {
  @ApiProperty({ example: 'Lease, Mideba' })
   @IsString()
   @IsNotEmpty()
   name: string;
 
   @ApiProperty({ example: 'LEGALIZED or UNLEGALIZED', enum: CategoryType })
   @IsEnum(CategoryType)
   categoryType: CategoryType;

}
