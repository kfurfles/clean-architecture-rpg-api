import { OnEvent } from '@nestjs/event-emitter';
import { Injectable } from '@nestjs/common';
import { CharacterAttributesUpdatedEvent } from '../domain/events/character-attributes-updated.event';
import { LoggerService } from 'src/shared/logger/logger.service';

@Injectable()
export class CharacterAttributesUpdatedHandler {
  constructor(private readonly logger: LoggerService) {}

  @OnEvent(CharacterAttributesUpdatedEvent.name)
  handleCharacterAttributesUpdated({
    character,
  }: CharacterAttributesUpdatedEvent) {
    this.logger.info(
      `Character attributes updated: ID=${character.id}, Name=${character.name}`,
    );
  }
}
