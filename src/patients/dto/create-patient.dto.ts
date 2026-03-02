import { IsNotEmpty, IsString, IsOptional, IsDateString, IsEnum, IsUUID, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Gender } from '../../users/dto/create-user.dto';

export class CreatePatientDto {
  @ApiProperty({ example: 'John' })
  @IsNotEmpty()
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsOptional()
  @IsString()
  middleName: string;

  @ApiProperty({ example: 'Smith' })
  @IsNotEmpty()
  @IsString()
  lastName: string;

  @ApiProperty({ example: '0912345678' })
  @IsNotEmpty()
  @Matches(/^(?:\+251|251|0)(9|7|1)\d{8}$/)
  phoneNumber: string;

  @ApiProperty({ example: 'Dr. Alice Johnson' })
  @IsOptional()
  @IsString()
  primaryDoctor: string;

  @ApiProperty({ example: '1990-01-01' })
  @IsNotEmpty()
  @IsDateString()
  dob: string;

  @ApiProperty({ enum: Gender, example: Gender.Male })
  @IsNotEmpty()
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty({ example: 'region-uuid' })
  @IsNotEmpty()
  @IsUUID('4')
  regionId: string;



  @ApiProperty({ example: 'Central' })
  @IsOptional()
  @IsString()
  zone: string;

  @ApiProperty({ example: 'Addis Ketema' })
  @IsOptional()
  @IsString()
  woreda: string;

  @ApiProperty({ example: 'Addis Ababa' })
  @IsOptional()
  @IsString()
  city: string;
}