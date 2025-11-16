import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateWoredaDto {
  @ApiProperty({ example: '01' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: 'subcity-uuid' })
  @IsNotEmpty()
  @IsString()
  subcityId: string;

 
}
