import { IsNotEmpty, IsUUID, IsOptional, IsString, IsEnum, IsDateString, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { vipRequestType, Gender } from '@prisma/client';

export class CreateVipRequestDto {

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

  @ApiPropertyOptional({ example: 'I need VIP service for personal consultation' })
  @IsOptional()
  @IsString()
  whatDoYouWant: string;


  @ApiPropertyOptional({ example: ['Chat', 'Video Call'] })
  @IsOptional()
  @IsString({ each: true })
  appointmentType: string[];

  @ApiPropertyOptional({ example: 170 })
  @IsOptional()
  @IsNumber()
  height?: number;

  @ApiPropertyOptional({ example: 70 })
  @IsOptional()
  @IsNumber()
  weight?: number;

  @ApiPropertyOptional({ example: 'No known allergies' })
  @IsOptional()
  @IsString()
  drugAllergy?: string;

  @ApiPropertyOptional({ example: 'Hypertension, taking meds' })
  @IsOptional()
  @IsString()
  ongoingTreatment?: string;
}