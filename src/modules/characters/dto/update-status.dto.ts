import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { CharacterStatus } from '../domain/value-objects/character-status.vo';

export class UpdateCharacterStatusDto {
  @ApiProperty({ enum: CharacterStatus })
  @IsEnum(CharacterStatus)
  @IsNotEmpty()
  status: CharacterStatus;
}
