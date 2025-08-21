import { Inject, Injectable } from '@nestjs/common';
import { FindOneOptions, Repository } from 'typeorm';
import { isLeft } from 'fp-ts/Either';
import {
  ICharacterRepository,
  ICharacterRepositoryToken,
} from '../domain/repositories/character.repository';
import { CharacterOrmSQLiteEntity } from './entities/character.orm-entity';
import { Character } from '../domain/entities/character.entity';
import {
  PaginatedResponse,
  PaginationParams,
} from '../../../shared/types/paginated-response.type';

@Injectable()
export class CharacterRepository implements ICharacterRepository {
  constructor(
    @Inject(ICharacterRepositoryToken)
    private readonly ormRepository: Repository<CharacterOrmSQLiteEntity>,
  ) {}

  async save(character: Character): Promise<Character> {
    const ormEntity = this.domainToOrm(character);
    await this.ormRepository.save(ormEntity);
    return ormEntity.toEntity();
  }

  async findOne(query: FindOneOptions<CharacterOrmSQLiteEntity>) {
    const ormEntity = await this.ormRepository.findOne(query);

    if (!ormEntity) return null;
    return this.ormToEntity(ormEntity);
  }

  async findAllPaginated(
    params: PaginationParams,
  ): Promise<PaginatedResponse<Character>> {
    const [ormEntities, total] = await this.ormRepository.findAndCount({
      skip: params.skip,
      take: params.limit,
      order: { createdAt: 'DESC' },
    });

    const characters = ormEntities.map((e) => this.ormToEntity(e));

    const totalPages = Math.ceil(total / params.limit);
    const hasNextPage = params.page < totalPages;
    const hasPreviousPage = params.page > 1;

    return {
      data: characters,
      meta: {
        total,
        page: params.page,
        limit: params.limit,
        totalPages,
        hasNextPage,
        hasPreviousPage,
      },
    };
  }

  async update(id: string, character: Character): Promise<Character> {
    const ormEntity = this.domainToOrm(character);
    ormEntity.updatedAt = new Date();
    await this.ormRepository.update(id, ormEntity);

    const updatedOrmEntity = await this.ormRepository.findOne({
      where: { id },
    });

    if (!updatedOrmEntity) {
      throw new Error(`Character with id ${id} not found after update`);
    }

    return this.ormToEntity(updatedOrmEntity);
  }

  async delete(id: string): Promise<void> {
    await this.ormRepository.softDelete(id);
  }

  private domainToOrm(character: Character): CharacterOrmSQLiteEntity {
    const ormEntity = new CharacterOrmSQLiteEntity();
    ormEntity.id = character.id;
    ormEntity.name = character.name;
    ormEntity.vocation = character.vocation;
    ormEntity.status = character.status;

    const attrs = character.attrs;
    ormEntity.vitality = attrs.vitality;
    ormEntity.strength = attrs.strength;
    ormEntity.dexterity = attrs.dexterity;
    ormEntity.intelligence = attrs.intelligence;

    return ormEntity;
  }

  private ormToEntity(ormEntity: CharacterOrmSQLiteEntity) {
    const characterOrError = Character.create(
      {
        name: ormEntity.name,
        vocation: ormEntity.vocation,
        attrs: {
          vitality: ormEntity.vitality,
          strength: ormEntity.strength,
          dexterity: ormEntity.dexterity,
          intelligence: ormEntity.intelligence,
        },
        status: ormEntity.status,
      },
      ormEntity.id,
    );

    if (isLeft(characterOrError)) {
      throw new Error(
        `Error converting ORM to Domain: \n${characterOrError.left.join(', ')}`,
      );
    }

    return characterOrError.right;
  }
}
