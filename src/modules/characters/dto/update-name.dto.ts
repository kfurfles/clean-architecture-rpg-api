import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class UpdateCharacterNameDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;
}
