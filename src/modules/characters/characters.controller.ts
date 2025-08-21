import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { CreateCharacterUsecase } from './usecases/create.usecase';
import { UpdateAttributesCharacterUsecase } from './usecases/update-attributes.usecase';
import { UpdateStatusCharacterUsecase } from './usecases/update-status.usecase';
import { UpdateNameCharacterUsecase } from './usecases/update-name.usecase';
import { CreateCharacterDto } from './dto/create.dto';
import { UpdateCharacterAttributesDto } from './dto/update-attributes.dto';
import { UpdateCharacterStatusDto } from './dto/update-status.dto';
import { UpdateCharacterNameDto } from './dto/update-name.dto';
import { PaginationDto } from './dto/pagination.dto';
import { CharacterRepository } from './repository/character.repository';
import { FindCharacterUsecase } from './usecases/find.usecase';
import { FindAllCharactersUsecase } from './usecases/findall.usecase';
import { DeleteCharacterUsecase } from './usecases/delete.usecase';

@Controller('characters')
export class CharactersController {
  constructor(
    private readonly createUsecase: CreateCharacterUsecase,
    private readonly updateAttributesUsecase: UpdateAttributesCharacterUsecase,
    private readonly updateStatusUsecase: UpdateStatusCharacterUsecase,
    private readonly updateNameUsecase: UpdateNameCharacterUsecase,
    private readonly findUsecase: FindCharacterUsecase,
    private readonly findAllUsecase: FindAllCharactersUsecase,
    private readonly deleteUsecase: DeleteCharacterUsecase,
    private readonly characterRepository: CharacterRepository,
  ) {}

  @Post()
  create(@Body() createCharacterDto: CreateCharacterDto) {
    return this.createUsecase.execute(createCharacterDto);
  }

  @Get()
  findAll(@Query() paginationDto: PaginationDto) {
    return this.findAllUsecase.execute(paginationDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.findUsecase.execute(id);
  }

  @Patch(':id/attributes')
  updateAttributes(
    @Param('id') id: string,
    @Body() updateAttributesDto: UpdateCharacterAttributesDto,
  ) {
    return this.updateAttributesUsecase.execute(id, updateAttributesDto);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() updateCharacterStatusDto: UpdateCharacterStatusDto,
  ) {
    return this.updateStatusUsecase.execute(id, updateCharacterStatusDto);
  }

  @Patch(':id/name')
  updateName(
    @Param('id') id: string,
    @Body() updateCharacterNameDto: UpdateCharacterNameDto,
  ) {
    return this.updateNameUsecase.execute(id, updateCharacterNameDto);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.deleteUsecase.execute(id);
  }
}
