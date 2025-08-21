import { Module } from '@nestjs/common';
import { ICharacterRepositoryToken } from '../../../src/modules/characters/domain/repositories/character.repository';
import { DataSource } from 'typeorm';
import { CharacterOrmSQLiteEntity } from '../../../src/modules/characters/repository/entities/character.orm-entity';
import { CharacterRepository } from '../../../src/modules/characters/repository/character.repository';

export const SQLITE_TEST_TOKEN = Symbol('SQLITE_TOKEN');

@Module({
  providers: [
    {
      provide: SQLITE_TEST_TOKEN,
      useFactory: async () => {
        const dataSource = new DataSource({
          type: 'sqlite',
          database: ':memory:',
          entities: [CharacterOrmSQLiteEntity],
          synchronize: true,
          logging: false,
          dropSchema: true,
        });

        return dataSource.initialize();
      },
    },
    {
      provide: ICharacterRepositoryToken,
      useFactory: (dataSource: DataSource) =>
        dataSource.getRepository(CharacterOrmSQLiteEntity),
      inject: [SQLITE_TEST_TOKEN],
    },
    CharacterRepository,
  ],
  exports: [CharacterRepository, SQLITE_TEST_TOKEN],
})
export class TestCharactersRepositoryModule {}
