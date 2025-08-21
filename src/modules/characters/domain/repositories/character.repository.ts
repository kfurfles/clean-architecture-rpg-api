import { Character } from '../entities/character.entity';
import {
  PaginatedResponse,
  PaginationParams,
} from '../../../../shared/types/paginated-response.type';

export interface ICharacterRepository {
  save(character: Character): Promise<Character>;
  findOne(query: unknown): Promise<Character | null>;
  findAllPaginated(
    params: PaginationParams,
  ): Promise<PaginatedResponse<Character>>;
  update(id: string, character: Character): Promise<Character>;
  delete(id: string): Promise<void>;
}
export const ICharacterRepositoryToken = Symbol('ICharacterRepository');
