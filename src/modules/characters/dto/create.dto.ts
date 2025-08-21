import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Min, IsInt, Max } from 'class-validator';

export class CreateCharacterDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  vocation: string;

  @ApiProperty()
  @IsInt()
  @Min(0)
  @Max(1000)
  vitality: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  @Max(1000)
  strength: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  @Max(1000)
  dexterity: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  @Max(1000)
  intelligence: number;
}
