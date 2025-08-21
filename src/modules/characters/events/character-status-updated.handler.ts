import { OnEvent } from '@nestjs/event-emitter';
import { Injectable } from '@nestjs/common';
import { CharacterStatusUpdatedEvent } from '../domain/events/character-status-updated.event';
import { LoggerService } from 'src/shared/logger/logger.service';

@Injectable()
export class CharacterStatusUpdatedHandler {
  constructor(private readonly logger: LoggerService) {}

  @OnEvent(CharacterStatusUpdatedEvent.name)
  handleCharacterStatusUpdated({ character }: CharacterStatusUpdatedEvent) {
    this.logger.info(
      `Character status updated: ID=${character.id}, Name=${character.name}, New Status=${character.status}`,
    );
  }
}
