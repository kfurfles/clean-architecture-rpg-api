import { Module } from '@nestjs/common';
import { ICharacterRepositoryToken } from '../domain/repositories/character.repository';
import { DataSource } from 'typeorm';
import { CharacterOrmSQLiteEntity } from './entities/character.orm-entity';
import { CharacterRepository } from './character.repository';
import { ENV } from '../../../config/env';

export const SQLITE_TOKEN = Symbol('SQLITE_TOKEN');

@Module({
  providers: [
    {
      provide: SQLITE_TOKEN,
      useFactory: async () => {
        const dataSource = new DataSource({
          type: 'sqlite',
          database: ENV.DATABASE_IN_MEMORY ? ':memory:' : ENV.DATABASE_PATH,
          entities: [CharacterOrmSQLiteEntity],
          synchronize: true,
          logging: process.env.NODE_ENV === 'development',
        });

        return dataSource.initialize();
      },
    },
    {
      provide: ICharacterRepositoryToken,
      useFactory: (dataSource: DataSource) =>
        dataSource.getRepository(CharacterOrmSQLiteEntity),
      inject: [SQLITE_TOKEN],
    },
    CharacterRepository,
  ],
  exports: [CharacterRepository, SQLITE_TOKEN],
})
export class CharactersRepositoryModule {}
