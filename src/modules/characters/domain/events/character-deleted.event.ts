import { Character } from '../entities/character.entity';

export class CharacterDeletedEvent {
  constructor(public readonly character: Character) {}
}
