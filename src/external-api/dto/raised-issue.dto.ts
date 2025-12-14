import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class RaiseIssueDto {
  @ApiProperty({ description: 'Issue raised by' })
  @IsString()
  issueRaisedBy: string;

  @ApiProperty({ description: 'Customer name' })
  @IsString()
  customerName: string;

  @ApiProperty({ description: 'Subcity name' })
  @IsString()
  subcityName: string;

  @ApiProperty({ description: 'Woreda name' })
  @IsString()
  woredaName: string;

  @ApiPropertyOptional({ description: 'Title deed number' })
  @IsString()
  @IsOptional()
  titleDeedNum?: string;

  @ApiProperty({ description: 'Issue detail' })
  @IsString()
  issueDetail: string;


  @ApiPropertyOptional({ description: 'Rference number of DAMS folder' })
  @IsString()
  @IsOptional()
  refNo?: string;

}
