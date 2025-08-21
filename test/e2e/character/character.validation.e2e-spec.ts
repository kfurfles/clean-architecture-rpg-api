/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { faker } from '@faker-js/faker';
import {
  setupTestApp,
  createRandomUser,
  clearDatabase,
  closeDatabase,
} from '../helpers/setup';
import { CreateCharacterDto } from '../../../src/modules/characters/dto/create.dto';

describe('Character Validation (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await setupTestApp();
  });

  beforeEach(async () => {
    await clearDatabase(app);
  });

  afterAll(async () => {
    await closeDatabase(app);
    await app.close();
  }, 10000);

  describe('Character Creation Validation', () => {
    it('should validate character name length', () => {
      const invalidCharacter: CreateCharacterDto = {
        name: 'A',
        vocation: 'knight',
        vitality: 100,
        strength: 10,
        dexterity: 8,
        intelligence: 5,
      };

      return request(app.getHttpServer())
        .post('/characters')
        .send(invalidCharacter)
        .expect(400)
        .expect((response) => {
          expect(response.body.message).toContain(
            'Character name must have at least 3 characters',
          );
        });
    });

    it('should validate character name unique name', async () => {
      const createdChar = await createRandomUser(app);

      const duplicatedChar: CreateCharacterDto = {
        name: createdChar.name,
        vocation: 'knight',
        vitality: 100,
        strength: 10,
        dexterity: 8,
        intelligence: 5,
      };

      return request(app.getHttpServer())
        .post('/characters')
        .send(duplicatedChar)
        .expect(400)
        .expect((response) => {
          expect(response.body.message).toContain('The name should be unique');
        });
    });

    it('should validate character class', () => {
      const invalidCharacter: CreateCharacterDto = {
        name: `${faker.person.firstName()} ${faker.person.middleName()} ${faker.person.lastName()}`,
        vocation: 'InvalidClass',
        vitality: 100,
        strength: 10,
        dexterity: 8,
        intelligence: 5,
      };

      return request(app.getHttpServer())
        .post('/characters')
        .send(invalidCharacter)
        .expect(400)
        .expect((response) => {
          expect(response.body.message).toContain(
            'Vocation must be knight, paladin or mage',
          );
        });
    });

    it('should validate initial stats ranges', () => {
      const invalidCharacter: CreateCharacterDto = {
        name: `${faker.person.firstName()} ${faker.person.middleName()} ${faker.person.lastName()}`,
        vocation: 'knight',
        vitality: -100,
        strength: 20,
        dexterity: 8,
        intelligence: 5,
      };

      return request(app.getHttpServer())
        .post('/characters')
        .send(invalidCharacter)
        .expect(400)
        .expect((response) => {
          expect(response.body.message[0]).toContain(
            'vitality must not be less than 0',
          );
        });
    });

    it('should validate initial attributes', () => {
      const invalidCharacter = {
        name: faker.person.firstName(),
        vocation: 'mage',
        vitality: 100,
        dexterity: 8,
        intelligence: 5,
      };

      return request(app.getHttpServer())
        .post('/characters')
        .send(invalidCharacter)
        .expect(400)
        .expect((response) => {
          expect(response.body.message[0]).toContain(
            'strength must not be greater than 1000',
          );
          expect(response.body.message[1]).toContain(
            'strength must not be less than 0',
          );
        });
    });
  });

  describe('Character Update Validation', () => {
    it('should validate vitality updates', async () => {
      const baseCharacter = await createRandomUser(app);

      return request(app.getHttpServer())
        .patch(`/characters/${baseCharacter.id}/attributes`)
        .send({
          vitality: -50,
        })
        .expect(400)
        .expect((response) => {
          expect(response.body.message[0]).toContain(
            'vitality must not be less than 0',
          );
        });
    });

    it('should validate strength updates', async () => {
      const baseCharacter = await createRandomUser(app);

      return request(app.getHttpServer())
        .patch(`/characters/${baseCharacter.id}/attributes`)
        .send({
          strength: -10,
        })
        .expect(400)
        .expect((response) => {
          expect(response.body.message[0]).toContain(
            'strength must not be less than 0',
          );
        });
    });

    it('should validate dexterity updates', async () => {
      const baseCharacter = await createRandomUser(app);

      return request(app.getHttpServer())
        .patch(`/characters/${baseCharacter.id}/attributes`)
        .send({
          dexterity: -5,
        })
        .expect(400)
        .expect((response) => {
          expect(response.body.message[0]).toContain(
            'dexterity must not be less than 0',
          );
        });
    });

    it('should validate intelligence updates', async () => {
      const baseCharacter = await createRandomUser(app);

      return request(app.getHttpServer())
        .patch(`/characters/${baseCharacter.id}/attributes`)
        .send({
          intelligence: -3,
        })
        .expect(400)
        .expect((response) => {
          expect(response.body.message[0]).toContain(
            'intelligence must not be less than 0',
          );
        });
    });

    it('should validate multiple attribute updates', async () => {
      const baseCharacter = await createRandomUser(app);

      return request(app.getHttpServer())
        .patch(`/characters/${baseCharacter.id}/attributes`)
        .send({
          vitality: -20,
          strength: -15,
          dexterity: -10,
        })
        .expect(400)
        .expect((response) => {
          expect(response.body.message[0]).toContain(
            'vitality must not be less than 0',
          );
          expect(response.body.message[1]).toContain(
            'strength must not be less than 0',
          );
          expect(response.body.message[2]).toContain(
            'dexterity must not be less than 0',
          );
        });
    });

    it('should accept valid attribute updates', async () => {
      const baseCharacter = await createRandomUser(app);

      return request(app.getHttpServer())
        .patch(`/characters/${baseCharacter.id}/attributes`)
        .send({
          vitality: 150,
          strength: 20,
          dexterity: 15,
          intelligence: 12,
        })
        .expect(200)
        .expect((response) => {
          expect(response.body.vitality).toBe(150);
          expect(response.body.strength).toBe(20);
          expect(response.body.dexterity).toBe(15);
          expect(response.body.intelligence).toBe(12);
        });
    });

    it('should validate non-integer attribute values', async () => {
      const baseCharacter = await createRandomUser(app);

      return request(app.getHttpServer())
        .patch(`/characters/${baseCharacter.id}/attributes`)
        .send({
          vitality: 10.5,
          strength: 'invalid',
        })
        .expect(400)
        .expect((response) => {
          expect(response.body.message[0]).toContain(
            'vitality must be an integer number',
          );
          expect(response.body.message[1]).toContain(
            'strength must not be greater than 1000',
          );
          expect(response.body.message[2]).toContain(
            'strength must not be less than 0',
          );
          expect(response.body.message[3]).toContain(
            'strength must be an integer number',
          );
        });
    });

    it('should allow partial attribute updates', async () => {
      const baseCharacter = await createRandomUser(app);

      return request(app.getHttpServer())
        .patch(`/characters/${baseCharacter.id}/attributes`)
        .send({
          vitality: 200,
        })
        .expect(200)
        .expect((response) => {
          expect(response.body.vitality).toBe(200);
          expect(response.body.strength).toBeDefined();
          expect(response.body.dexterity).toBeDefined();
          expect(response.body.intelligence).toBeDefined();
        });
    });
  });
});
