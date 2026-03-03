import { ApiProperty } from '@nestjs/swagger';

// DTO for starting a VIP request - no fields needed
export class StartVipRequestDto {
  @ApiProperty({ example: 'Starting the consultation' })
  // No validation needed - this is just a trigger endpoint
  _placeholder?: never;
}
