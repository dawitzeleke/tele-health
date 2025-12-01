import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEnum } from 'class-validator';
import { OwnerIdType } from '@prisma/client';

export class ValidateOwnerId {
  

  @ApiProperty({ enum: OwnerIdType, example: OwnerIdType.FAYDA })
  @IsEnum(OwnerIdType)
  ownerIdType: OwnerIdType;

 

  @ApiPropertyOptional({ example: 'USER-000001223' })
  @IsString()
  id: string;

}
