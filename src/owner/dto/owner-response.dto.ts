import { ApiProperty } from '@nestjs/swagger';

export class OwnerResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Abebe Kebede' })
  fullName: string;

  @ApiProperty({ example: '0911223344' })
  phone: string;

  @ApiProperty({ example: 'AA/123456' })
  idNumber: string;

  @ApiProperty({ example: 'TIN-4534543' })
  tinNumber: string;

  @ApiProperty({ example: 'client-uuid' })
  clientId: string;

  @ApiProperty({ example: '2025-11-15T06:00:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2025-11-15T06:00:00Z' })
  updatedAt: Date;
}
