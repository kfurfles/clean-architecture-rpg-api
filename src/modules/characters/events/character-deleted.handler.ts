import { OnEvent } from '@nestjs/event-emitter';
import { Injectable } from '@nestjs/common';
import { CharacterDeletedEvent } from '../domain/events/character-deleted.event';
import { LoggerService } from 'src/shared/logger/logger.service';

@Injectable()
export class CharacterDeletedHandler {
  constructor(private readonly logger: LoggerService) {}

  @OnEvent(CharacterDeletedEvent.name)
  handleCharacterDeleted({ character }: CharacterDeletedEvent) {
    this.logger.info(
      `Character deleted: ID=${character.id}, Name=${character.name}`,
    );
  }
}
