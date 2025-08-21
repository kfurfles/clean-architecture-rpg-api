import { Character } from '../entities/character.entity';

export class CharacterNameUpdatedEvent {
  constructor(public readonly character: Character) {}
}
