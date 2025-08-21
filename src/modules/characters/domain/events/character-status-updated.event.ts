import { Character } from '../entities/character.entity';

export class CharacterStatusUpdatedEvent {
  constructor(public readonly character: Character) {}
}
