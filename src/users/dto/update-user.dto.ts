
import { IsString, IsOptional, IsEmail, MinLength, IsUUID, Matches, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';


export enum Gender {
  Male = 'Male',
  Female = 'Female',
}

export class UpdateUserDto  {
  @ApiProperty({ example: 'john.doe' })
 
  
    @ApiProperty({ example: 'John Doe' })
      @IsString()
      @Matches(/^[A-Za-z/]+( [A-Za-z/]+)+$/, {
        message: 'name must contain only letters and "/", and must have at least two words',
      })
      fullName: string;
    
    
      @ApiProperty({ example: 'john.doe@example.com' })
      @IsEmail({}, { message: 'email must be a valid email address' })
      @Matches(/^[\w.+-]+@[\w-]+\.[\w.-]+$/, {
        message: 'email must be a valid email format',
      })
      email: string;
    
    
      @ApiProperty({ example: Gender.Male, enum: Gender })
      @IsEnum(Gender, { message: 'gender must be either Male or Female' })
      gender: Gender;
    
    
    
    
      @ApiPropertyOptional({ example: '0912345678' })
      @Matches(/^(?:\+251|251|0)(9|7|1)\d{8}$/, {
        message: 'phone must be a valid Ethiopian phone number',
      })
      phoneNumber: string;
    
      @ApiProperty({ example: 'UUID : 462f-cce3-hr44-yr44' })
      @IsOptional()
      @IsUUID('4', { message: 'Branch ID must be a valid UUID' })
      branchId?: string;

        @ApiProperty({ example: 'UUID : 462f-cce3-hr44-yr44' })
        @IsOptional()
        @IsUUID('4', { message: 'Consultancy service ID must be a valid UUID' })
        consultancyServiceId?: string;
    
      @ApiPropertyOptional({ example: 'role-id-UUID : a54b-8eba-a45c-a54d' })
      @IsOptional()
      @IsUUID('4', { message: 'Role Id must be a valid UUID' })
      roleId?: string;


}
