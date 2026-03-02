import { IsOptional, IsString, IsDateString, IsEnum, IsUUID, Matches } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Gender } from '../../users/dto/create-user.dto';

export class UpdatePatientDto {
  @ApiPropertyOptional({ example: 'John Updated' })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiPropertyOptional({ example: 'Doe Updated' })
  @IsOptional()
  @IsString()
  middleName?: string;

  @ApiPropertyOptional({ example: 'Smith Updated' })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional({ example: '0912345678' })
  @IsOptional()
  @Matches(/^(?:\+251|251|0)(9|7|1)\d{8}$/)
  phoneNumber?: string;

  @ApiPropertyOptional({ example: 'Dr. Alice Johnson Updated' })
  @IsOptional()
  @IsString()
  primaryDoctor?: string;

  @ApiPropertyOptional({ example: '1990-01-01' })
  @IsOptional()
  @IsDateString()
  dob?: string;

  @ApiPropertyOptional({ enum: Gender, example: Gender.Male })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiPropertyOptional({ example: 'region-uuid' })
  @IsOptional()
  @IsUUID('4')
  regionId?: string;


  @ApiPropertyOptional({ example: 'Central Updated' })
  @IsOptional()
  @IsString()
  zone?: string;

  @ApiPropertyOptional({ example: 'Addis Ketema Updated' })
  @IsOptional()
  @IsString()
  woreda?: string;

  @ApiPropertyOptional({ example: 'Addis Ababa Updated' })
  @IsOptional()
  @IsString()
  city?: string;
}