import { OnEvent } from '@nestjs/event-emitter';
import { Injectable } from '@nestjs/common';
import { CharacterCreatedEvent } from '../domain/events/character-created.event';
import { LoggerService } from 'src/shared/logger/logger.service';

@Injectable()
export class CharacterCreatedHandler {
  constructor(private readonly logger: LoggerService) {}

  @OnEvent(CharacterCreatedEvent.name)
  handleCharacterCreated({ character }: CharacterCreatedEvent) {
    this.logger.info(
      `Character created: ID=${character.id}, Name=${character.name}`,
    );
  }
}
