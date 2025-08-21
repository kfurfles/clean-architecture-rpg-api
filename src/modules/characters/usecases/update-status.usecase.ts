import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UpdateCharacterStatusDto } from '../dto/update-status.dto';
import { CharacterRepository } from '../repository/character.repository';
import { Character } from '../domain/entities/character.entity';
import { isLeft } from 'fp-ts/lib/Either';
import { CharacterStatusUpdatedEvent } from '../domain/events/character-status-updated.event';
import { LoggerService } from '../../../shared/logger';
import { LogContext } from '../../../shared/decorators';

@Injectable()
export class UpdateStatusCharacterUsecase {
  constructor(
    private readonly characterRepository: CharacterRepository,
    private readonly eventEmitter: EventEmitter2,
    private readonly logger: LoggerService,
  ) {}

  @LogContext({
    operation: 'character_status_update',
  })
  async execute(id: string, { status }: UpdateCharacterStatusDto) {
    this.logger.info('Attempting to update character status', {
      characterId: id,
      newStatus: status,
    });

    const existingCharacter = await this.characterRepository.findOne({
      where: { id },
    });

    if (!existingCharacter) {
      this.logger.warn('Update status failed - character not found', {
        characterId: id,
      });
      throw new NotFoundException(`Character with id ${id} not found`);
    }

    const updatedCharacterOrError = Character.create(
      {
        name: existingCharacter.name,
        vocation: existingCharacter.vocation,
        attrs: existingCharacter.attrs,
        status,
      },
      existingCharacter.id,
    );

    if (isLeft(updatedCharacterOrError)) {
      this.logger.logValidationError(
        'Character',
        updatedCharacterOrError.left,
        { characterId: id, newStatus: status },
      );
      throw new BadRequestException(updatedCharacterOrError.left);
    }

    const updatedCharacter = await this.characterRepository.update(
      id,
      updatedCharacterOrError.right,
    );

    this.logger.logCharacterOperation('status-updated', id, undefined, {
      name: existingCharacter.name,
      vocation: existingCharacter.vocation,
      oldStatus: existingCharacter.status,
      newStatus: status,
    });

    this.eventEmitter.emit(
      CharacterStatusUpdatedEvent.name,
      new CharacterStatusUpdatedEvent(updatedCharacter),
    );

    return updatedCharacter;
  }
}
