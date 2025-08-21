import { Character } from '../entities/character.entity';

export class CharacterAttributesUpdatedEvent {
  constructor(public readonly character: Character) {}
}
