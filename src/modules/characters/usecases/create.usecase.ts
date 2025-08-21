import { BadRequestException, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CreateCharacterDto } from '../dto/create.dto';
import { CharacterRepository } from '../repository/character.repository';
import { Character } from '../domain/entities/character.entity';
import { isLeft, isRight } from 'fp-ts/lib/Either';
import { CharacterStatus } from '../domain/value-objects/character-status.vo';
import { CharacterCreatedEvent } from '../domain/events/character-created.event';
import { LoggerService } from '../../../shared/logger';
import { LogContext } from '../../../shared/decorators';

@Injectable()
export class CreateCharacterUsecase {
  constructor(
    private readonly characterRepository: CharacterRepository,
    private readonly eventEmitter: EventEmitter2,
    private readonly logger: LoggerService,
  ) {}

  @LogContext({
    operation: 'character_creation',
  })
  async execute({
    name,
    vocation,
    dexterity,
    intelligence,
    strength,
    vitality,
  }: CreateCharacterDto) {
    this.logger.info('Attempting to create character', { name, vocation });

    const foundByName = await this.characterRepository.findOne({
      where: {
        name,
      },
    });

    if (foundByName) {
      this.logger.warn('Character creation failed - name already exists', {
        name,
      });
      throw new BadRequestException('The name should be unique');
    }

    const characterOrError = Character.create({
      name,
      vocation,
      attrs: {
        dexterity,
        intelligence,
        strength,
        vitality,
      },
      status: CharacterStatus.ACTIVE,
    });

    if (isLeft(characterOrError)) {
      this.logger.logValidationError('Character', characterOrError.left, {
        name,
        vocation,
      });
      throw new BadRequestException(characterOrError.left);
    }

    if (isRight(characterOrError)) {
      const newCharacter = await this.characterRepository.save(
        characterOrError.right,
      );

      this.logger.logCharacterOperation('created', newCharacter.id, undefined, {
        name: newCharacter.name,
        vocation: newCharacter.vocation,
        attributes: newCharacter.attrs,
      });

      this.eventEmitter.emit(
        CharacterCreatedEvent.name,
        new CharacterCreatedEvent(newCharacter),
      );

      return newCharacter;
    }

    throw new BadRequestException('Failed to create character');
  }
}
