import { Injectable, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CharacterRepository } from '../repository/character.repository';
import { CharacterDeletedEvent } from '../domain/events/character-deleted.event';
import { LoggerService } from '../../../shared/logger';
import { LogContext } from '../../../shared/decorators';

@Injectable()
export class DeleteCharacterUsecase {
  constructor(
    private readonly characterRepository: CharacterRepository,
    private readonly eventEmitter: EventEmitter2,
    private readonly logger: LoggerService,
  ) {}

  @LogContext({
    operation: 'character_deletion',
  })
  async execute(characterId: string) {
    this.logger.info('Attempting to delete character', { characterId });

    const existingCharacter = await this.characterRepository.findOne({
      where: { id: characterId },
    });

    if (!existingCharacter) {
      this.logger.warn('Delete failed - character not found', { characterId });
      throw new NotFoundException('Character not found');
    }

    await this.characterRepository.delete(characterId);

    this.logger.logCharacterOperation('deleted', characterId, undefined, {
      name: existingCharacter.name,
      vocation: existingCharacter.vocation,
    });

    this.eventEmitter.emit(
      CharacterDeletedEvent.name,
      new CharacterDeletedEvent(existingCharacter),
    );
  }
}
