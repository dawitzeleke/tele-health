import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateSubcityDto } from './create-subcity.dto';
import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateSubcityDto {
   @ApiProperty({ example: 'Bole' })
    @IsNotEmpty()
    @IsString()
    name: string;
}
