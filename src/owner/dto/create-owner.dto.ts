import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, Matches } from 'class-validator';
import { OwnerIdType, OwnerType } from '@prisma/client';

export class CreateOwnerDto {
  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @Matches(/^[A-Za-z/]+( [A-Za-z/]+)+$/, {
    message: 'Owner name must contain only letters and "/", and must have at least two words',
  })
  name: string;

  @ApiProperty({ example: 'FD-123456' })
  @IsString()
  @IsNotEmpty()
  ownerIdNumber: string;

  @ApiProperty({ enum: OwnerIdType, example: OwnerIdType.FAYDA })
  @IsEnum(OwnerIdType)
  ownerIdType: string;

  @ApiProperty({ enum: OwnerType, example: OwnerType.INDIVIDUAL })
  @IsEnum(OwnerType)
  ownerType: OwnerType;

  @ApiPropertyOptional({ example: '0911223344' })
  @IsOptional()
  @IsString()
  @Matches(/^(?:\+251|251|0)(9|7|1)\d{8}$/, {
    message: 'phone must be a valid Ethiopian phone number',
  })
  phone?: string;

  @ApiPropertyOptional({ example: 'test@example.com' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ example: 'Addis Ababa, Bole' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'REG-334455' })
  @IsOptional()
  @IsString()
  registrationNumber?: string;

  @ApiPropertyOptional({ example: 'This owner is a manufacturer' })
  @IsOptional()
  @IsString()
  description?: string;
}
