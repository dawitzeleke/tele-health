import { CreateOwnerFolderDto } from './create-owner-folder.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOwnerFolderDtoSwagger extends CreateOwnerFolderDto {
  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Title deed file if it is legalized category',
  })
  titleDeed?: any;
}
