import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CharacterRepository } from '../repository/character.repository';
import { Character } from '../domain/entities/character.entity';
import { isLeft } from 'fp-ts/lib/Either';
import { UpdateCharacterNameDto } from '../dto/update-name.dto';
import { CharacterNameUpdatedEvent } from '../domain/events/character-name-updated.event';
import { LoggerService } from '../../../shared/logger';
import { LogContext } from '../../../shared/decorators';

@Injectable()
export class UpdateNameCharacterUsecase {
  constructor(
    private readonly characterRepository: CharacterRepository,
    private readonly eventEmitter: EventEmitter2,
    private readonly logger: LoggerService,
  ) {}

  @LogContext({
    operation: 'character_name_update',
  })
  async execute(id: string, { name }: UpdateCharacterNameDto) {
    this.logger.info('Attempting to update character name', {
      characterId: id,
      newName: name,
    });

    const character = await this.characterRepository.findOne({ where: { id } });

    if (!character) {
      this.logger.warn('Update name failed - character not found', {
        characterId: id,
      });
      throw new NotFoundException('Character not found');
    }

    const existingCharacter = await this.characterRepository.findOne({
      where: { name },
    });

    if (existingCharacter) {
      this.logger.warn('Update name failed - name already exists', {
        characterId: id,
        newName: name,
        existingCharacterId: existingCharacter.id,
      });
      throw new BadRequestException(`The name should be unique`);
    }

    const updatedCharacterOrError = Character.create(
      {
        name: name,
        vocation: character.vocation,
        attrs: character.attrs,
        status: character.status,
      },
      character.id,
    );

    if (isLeft(updatedCharacterOrError)) {
      this.logger.logValidationError(
        'Character',
        updatedCharacterOrError.left,
        { characterId: id, newName: name },
      );
      throw new BadRequestException(updatedCharacterOrError.left);
    }

    const updatedCharacter = await this.characterRepository.update(
      id,
      updatedCharacterOrError.right,
    );

    this.logger.logCharacterOperation('name-updated', id, undefined, {
      oldName: character.name,
      newName: name,
      vocation: character.vocation,
    });

    this.eventEmitter.emit(
      CharacterNameUpdatedEvent.name,
      new CharacterNameUpdatedEvent(updatedCharacter),
    );

    return updatedCharacter;
  }
}
