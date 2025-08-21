import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UpdateCharacterAttributesDto } from '../dto/update-attributes.dto';
import { CharacterRepository } from '../repository/character.repository';
import { Character } from '../domain/entities/character.entity';
import { Attributes } from '../domain/value-objects/attributes.vo';
import { isLeft } from 'fp-ts/lib/Either';
import { CharacterAttributesUpdatedEvent } from '../domain/events/character-attributes-updated.event';
import { LoggerService } from '../../../shared/logger';
import { LogContext } from '../../../shared/decorators';

@Injectable()
export class UpdateAttributesCharacterUsecase {
  constructor(
    private readonly characterRepository: CharacterRepository,
    private readonly eventEmitter: EventEmitter2,
    private readonly logger: LoggerService,
  ) {}

  @LogContext({
    operation: 'character_attributes_update',
  })
  async execute(characterId: string, updateData: UpdateCharacterAttributesDto) {
    this.logger.info('Attempting to update character attributes', {
      characterId,
      updateData,
    });

    const existingCharacter = await this.characterRepository.findOne({
      where: { id: characterId },
    });

    if (!existingCharacter) {
      this.logger.warn('Update attributes failed - character not found', {
        characterId,
      });
      throw new NotFoundException('Character not found');
    }

    const newAttributes = {
      vitality: updateData.vitality ?? existingCharacter.attrs.vitality,
      strength: updateData.strength ?? existingCharacter.attrs.strength,
      dexterity: updateData.dexterity ?? existingCharacter.attrs.dexterity,
      intelligence:
        updateData.intelligence ?? existingCharacter.attrs.intelligence,
    };

    const attributesOrError = Attributes.create(newAttributes);

    if (isLeft(attributesOrError)) {
      this.logger.logValidationError('Attributes', attributesOrError.left, {
        characterId,
        updateData,
      });
      throw new BadRequestException(attributesOrError.left);
    }

    const updatedCharacterOrError = Character.create(
      {
        name: existingCharacter.name,
        vocation: existingCharacter.vocation,
        attrs: newAttributes,
      },
      existingCharacter.id,
    );

    if (isLeft(updatedCharacterOrError)) {
      this.logger.logValidationError(
        'Character',
        updatedCharacterOrError.left,
        { characterId, updateData },
      );
      throw new BadRequestException(updatedCharacterOrError.left);
    }

    const updatedCharacter = await this.characterRepository.update(
      characterId.toString(),
      updatedCharacterOrError.right,
    );

    this.logger.logCharacterOperation(
      'attributes-updated',
      characterId,
      undefined,
      {
        name: existingCharacter.name,
        vocation: existingCharacter.vocation,
        oldAttributes: existingCharacter.attrs,
        newAttributes: updatedCharacter.attrs,
        updatedFields: Object.keys(updateData).filter(
          (key) => updateData[key] !== undefined,
        ),
      },
    );

    this.eventEmitter.emit(
      CharacterAttributesUpdatedEvent.name,
      new CharacterAttributesUpdatedEvent(updatedCharacter),
    );

    return {
      id: updatedCharacter.id,
      name: updatedCharacter.name,
      vocation: updatedCharacter.vocation,
      vitality: updatedCharacter.attrs.vitality,
      strength: updatedCharacter.attrs.strength,
      dexterity: updatedCharacter.attrs.dexterity,
      intelligence: updatedCharacter.attrs.intelligence,
    };
  }
}
