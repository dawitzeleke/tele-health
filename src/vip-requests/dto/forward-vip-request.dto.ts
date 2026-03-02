import { IsNotEmpty, IsUUID, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ForwardVipRequestDto {
  @ApiProperty({ example: 'consultancy-service-uuid' })
  @IsNotEmpty()
  @IsUUID('4')
  consultancyServiceId: string;

  @ApiProperty({ example: 'specialist-user-uuid' })
  @IsNotEmpty()
  @IsUUID('4')
  specialistId: string;
}