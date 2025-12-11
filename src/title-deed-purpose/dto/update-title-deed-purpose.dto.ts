// src/title-deed-purpose/dto/update-title-deed-purpose.dto.ts
import { PartialType } from '@nestjs/swagger';
import { CreateTitleDeedPurposeDto } from './create-title-deed-purpose.dto';

export class UpdateTitleDeedPurposeDto extends PartialType(CreateTitleDeedPurposeDto) {}
