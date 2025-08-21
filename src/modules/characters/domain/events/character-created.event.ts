import { Character } from '../entities/character.entity';

export class CharacterCreatedEvent {
  constructor(public readonly character: Character) {}
}
