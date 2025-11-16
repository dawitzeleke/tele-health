import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateWoredaDto } from './create-woreda.dto';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateWoredaDto  {
    @ApiProperty({ example: '01' })
    @IsNotEmpty()
    @IsString()
    name: string;
  
    @ApiProperty({ example: 'subcity-uuid' })
    @IsNotEmpty()
    @IsString()
    subcityId: string;
}
