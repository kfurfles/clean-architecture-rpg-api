import { OnEvent } from '@nestjs/event-emitter';
import { Injectable } from '@nestjs/common';
import { CharacterNameUpdatedEvent } from '../domain/events/character-name-updated.event';
import { LoggerService } from 'src/shared/logger/logger.service';

@Injectable()
export class CharacterNameUpdatedHandler {
  constructor(private readonly logger: LoggerService) {}

  @OnEvent(CharacterNameUpdatedEvent.name)
  handleCharacterNameUpdated({ character }: CharacterNameUpdatedEvent) {
    this.logger.info(
      `Character name updated: ID=${character.id}, New Name=${character.name}`,
    );
  }
}
