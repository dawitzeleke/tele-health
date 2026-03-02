import { IsNotEmpty, IsUUID, IsOptional, IsString, IsEnum, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { vipRequestType, Gender } from '@prisma/client';

export class CreateVipRequestDto {
  @ApiProperty({ example: 'user-uuid' })
  @IsNotEmpty()
  @IsUUID('4')
  patientId: string;

  @ApiProperty({ enum: vipRequestType })
  @IsEnum(vipRequestType)
  vipRequestType: vipRequestType;

  @ApiPropertyOptional({ example: 'John' })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiPropertyOptional({ example: 'Doe' })
  @IsOptional()
  @IsString()
  middleName?: string;

  @ApiPropertyOptional({ example: 'Family' })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional({ example: '1990-01-01T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  dob?: string;

  @ApiPropertyOptional({ enum: Gender })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiProperty({ example: 'I need VIP service for personal consultation' })
  @IsNotEmpty()
  @IsString()
  whatDoYouWant: string;

  @ApiProperty({ example: 'No known allergies' })
  @IsNotEmpty()
  @IsString()
  drugAllergy: string;

  @ApiProperty({ example: 'Hypertension, taking meds' })
  @IsNotEmpty()
  @IsString()
  ongoingTreatment: string;
}