import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { faker } from '@faker-js/faker';
import { DataSource } from 'typeorm';
import { TestAppModule } from './test-app.module';
import { Character } from 'src/modules/characters/domain/entities/character.entity';
import { CharacterRepository } from 'src/modules/characters/repository/character.repository';
import { isLeft } from 'fp-ts/Either';
import { SQLITE_TEST_TOKEN } from './test-repository.module';

export async function setupTestApp(): Promise<INestApplication> {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [TestAppModule],
  }).compile();

  const app = moduleFixture.createNestApplication();

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
    }),
  );

  await app.init();

  return app;
}

export async function createRandomUser(
  app: INestApplication<any>,
): Promise<Character> {
  const characterRepository = app.get<CharacterRepository>(CharacterRepository);

  const characterData = {
    name: `${faker.person.firstName()} ${faker.person.middleName()} ${faker.person.lastName()}`,
    vocation: faker.helpers.arrayElement(['knight', 'mage', 'paladin']),
    attrs: {
      vitality: faker.number.int({ min: 1, max: 100 }),
      strength: faker.number.int({ min: 1, max: 100 }),
      dexterity: faker.number.int({ min: 1, max: 100 }),
      intelligence: faker.number.int({ min: 1, max: 100 }),
    },
  };

  const characterOrError = Character.create(characterData);

  if (isLeft(characterOrError)) {
    throw new Error(
      `Failed to create test character: ${characterOrError.left.join(', ')}`,
    );
  }

  const savedCharacter = await characterRepository.save(characterOrError.right);
  return savedCharacter;
}

export async function clearDatabase(app: INestApplication<any>) {
  const dataSource = app.get<DataSource>(SQLITE_TEST_TOKEN);
  await dataSource.dropDatabase();
  await dataSource.synchronize();
}

export async function closeDatabase(app: INestApplication<any>) {
  try {
    const dataSource = app.get<DataSource>(SQLITE_TEST_TOKEN);
    if (dataSource && dataSource.isInitialized) {
      await dataSource.destroy();
    }
  } catch (error) {
    console.warn('Database connection cleanup warning:', error);
  }
}
