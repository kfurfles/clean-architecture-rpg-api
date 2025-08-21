/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import {
  setupTestApp,
  createRandomUser,
  clearDatabase,
  closeDatabase,
} from '../helpers/setup';
import { Character } from 'src/modules/characters/domain/entities/character.entity';
import { faker } from '@faker-js/faker';

describe('Character CRUD Operations (e2e)', () => {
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

  describe('POST /characters', () => {
    it('should create a new character', async () => {
      const mockCharacter = {
        name: `${faker.person.firstName()} ${faker.person.middleName()} ${faker.person.lastName()}`,
        vocation: 'knight',
        vitality: 100,
        strength: 10,
        dexterity: 8,
        intelligence: 5,
      };
      const response = await request(app.getHttpServer())
        .post('/characters')
        .send(mockCharacter)
        .expect(201);

      const responseBody = response.body as {
        id: string;
        name: string;
        vocation: string;
      };
      expect(responseBody).toHaveProperty('id');
      expect(responseBody.name).toBe(mockCharacter.name);
      expect(responseBody.vocation).toBe(mockCharacter.vocation);
    });

    it('should fail to create character with missing required fields', () => {
      return request(app.getHttpServer())
        .post('/characters')
        .send({
          name: 'Invalid Character',
        })
        .expect(400);
    });
  });

  describe('GET /characters', () => {
    it('should return paginated characters with default values', async () => {
      await Promise.all([
        createRandomUser(app),
        createRandomUser(app),
        createRandomUser(app),
      ]);

      return request(app.getHttpServer())
        .get('/characters')
        .expect(200)
        .expect((response) => {
          const paginatedResponse = response.body as {
            data: unknown[];
            meta: {
              total: number;
              page: number;
              limit: number;
              totalPages: number;
              hasNextPage: boolean;
              hasPreviousPage: boolean;
            };
          };

          expect(paginatedResponse).toHaveProperty('data');
          expect(paginatedResponse).toHaveProperty('meta');

          expect(Array.isArray(paginatedResponse.data)).toBe(true);
          expect(paginatedResponse.data.length).toBeGreaterThan(0);
          expect(paginatedResponse.data.length).toBeLessThanOrEqual(10);

          expect(paginatedResponse.meta).toHaveProperty('total');
          expect(paginatedResponse.meta).toHaveProperty('page', 1);
          expect(paginatedResponse.meta).toHaveProperty('limit', 10);
          expect(paginatedResponse.meta).toHaveProperty('totalPages');
          expect(paginatedResponse.meta).toHaveProperty('hasNextPage');
          expect(paginatedResponse.meta).toHaveProperty(
            'hasPreviousPage',
            false,
          );
        });
    });

    it('should return paginated characters with custom parameters', async () => {
      await Promise.all([
        createRandomUser(app),
        createRandomUser(app),
        createRandomUser(app),
        createRandomUser(app),
        createRandomUser(app),
      ]);

      return request(app.getHttpServer())
        .get('/characters?page=1&limit=3')
        .expect(200)
        .expect((response) => {
          const paginatedResponse = response.body as {
            data: unknown[];
            meta: {
              total: number;
              page: number;
              limit: number;
            };
          };

          expect(paginatedResponse.data).toHaveLength(3);
          expect(paginatedResponse.meta.page).toBe(1);
          expect(paginatedResponse.meta.limit).toBe(3);
          expect(paginatedResponse.meta.total).toBeGreaterThanOrEqual(5);
        });
    });

    it('should navigate between pages correctly', async () => {
      const users = new Array(15).fill(0).map(() => createRandomUser(app));
      await Promise.all(users);

      const page1Response = await request(app.getHttpServer())
        .get('/characters?page=1&limit=5')
        .expect(200);

      const page1Body = page1Response.body as {
        data: { id: string }[];
        meta: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
          hasNextPage: boolean;
          hasPreviousPage: boolean;
        };
      };

      expect(page1Body.data).toHaveLength(5);
      expect(page1Body.meta.page).toBe(1);
      expect(page1Body.meta.limit).toBe(5);
      expect(page1Body.meta.total).toBe(15);
      expect(page1Body.meta.totalPages).toBe(3);
      expect(page1Body.meta.hasNextPage).toBe(true);
      expect(page1Body.meta.hasPreviousPage).toBe(false);

      const page2Response = await request(app.getHttpServer())
        .get('/characters?page=2&limit=5')
        .expect(200);

      const page2Body = page2Response.body as typeof page1Body;

      expect(page2Body.data).toHaveLength(5);
      expect(page2Body.meta.page).toBe(2);
      expect(page2Body.meta.hasNextPage).toBe(true);
      expect(page2Body.meta.hasPreviousPage).toBe(true);

      const page3Response = await request(app.getHttpServer())
        .get('/characters?page=3&limit=5')
        .expect(200);

      const page3Body = page3Response.body as typeof page1Body;

      expect(page3Body.data).toHaveLength(5);
      expect(page3Body.meta.page).toBe(3);
      expect(page3Body.meta.hasNextPage).toBe(false);
      expect(page3Body.meta.hasPreviousPage).toBe(true);

      const page1Ids = page1Body.data.map((char) => char.id);
      const page2Ids = page2Body.data.map((char) => char.id);
      const page3Ids = page3Body.data.map((char) => char.id);

      expect(
        page1Ids.filter((id: string) => page2Ids.includes(id)),
      ).toHaveLength(0);
      expect(
        page2Ids.filter((id: string) => page3Ids.includes(id)),
      ).toHaveLength(0);
      expect(
        page1Ids.filter((id: string) => page3Ids.includes(id)),
      ).toHaveLength(0);
    });

    it('should handle out of bounds page gracefully', async () => {
      await createRandomUser(app);

      return request(app.getHttpServer())
        .get('/characters?page=999&limit=10')
        .expect(200)
        .expect((response) => {
          expect(response.body.data).toHaveLength(0);
          expect(response.body.meta.page).toBe(999);
          expect(response.body.meta.hasNextPage).toBe(false);
          expect(response.body.meta.hasPreviousPage).toBe(true);
        });
    });

    it('should validate pagination parameters', async () => {
      await request(app.getHttpServer()).get('/characters?page=0').expect(400);

      await request(app.getHttpServer()).get('/characters?limit=0').expect(400);

      await request(app.getHttpServer()).get('/characters?page=-1').expect(400);

      await request(app.getHttpServer())
        .get('/characters?limit=-5')
        .expect(400);
    });

    it('should return a specific character by ID', async () => {
      const createdChar = await createRandomUser(app);

      return request(app.getHttpServer())
        .get(`/characters/${createdChar.id}`)
        .expect(200)
        .expect((response) => {
          const character = response.body as Character;
          expect(character.id).toBe(createdChar.id);
          expect(character.name).toBe(createdChar.name);
          expect(character.status).toBe(createdChar.status);
          expect(character.attrs.dexterity).toBe(createdChar.attrs.dexterity);
        });
    });

    it('should return 404 for non-existent character', () => {
      return request(app.getHttpServer())
        .get('/characters/non-existent-id')
        .expect(404);
    });
  });

  describe('PATCH /characters/:id/name', () => {
    it('should update character name successfully', async () => {
      const createdChar = await createRandomUser(app);
      const newName =
        `${faker.person.firstName()} ${faker.person.middleName()} ${faker.person.lastName()}` +
        '_Updated';

      const response = await request(app.getHttpServer())
        .patch(`/characters/${createdChar.id}/name`)
        .send({ name: newName })
        .expect(200);

      const updatedChar = response.body as Character;
      expect(updatedChar.name).toBe(newName);
      expect(updatedChar.id).toBe(createdChar.id);
      expect(updatedChar.vocation).toBe(createdChar.vocation);
    });

    it('should fail to update name when character does not exist', () => {
      return request(app.getHttpServer())
        .patch('/characters/non-existent-id/name')
        .send({ name: 'New Name' })
        .expect(404)
        .expect((response) => {
          expect(response.body.message).toContain('Character not found');
        });
    });

    it('should fail to update name when name already exists', async () => {
      const firstChar = await createRandomUser(app);
      const secondChar = await createRandomUser(app);

      return request(app.getHttpServer())
        .patch(`/characters/${secondChar.id}/name`)
        .send({ name: firstChar.name })
        .expect(400)
        .expect((response) => {
          expect(response.body.message).toContain('The name should be unique');
        });
    });

    it('should fail to update name when name is empty', async () => {
      const createdChar = await createRandomUser(app);

      return request(app.getHttpServer())
        .patch(`/characters/${createdChar.id}/name`)
        .send({ name: '' })
        .expect(400);
    });

    it('should fail to update name when name is not provided', async () => {
      const createdChar = await createRandomUser(app);

      return request(app.getHttpServer())
        .patch(`/characters/${createdChar.id}/name`)
        .send({})
        .expect(400);
    });
  });

  describe('PATCH /characters/:id/status', () => {
    it('should update character status to active successfully', async () => {
      const createdChar = await createRandomUser(app);

      const response = await request(app.getHttpServer())
        .patch(`/characters/${createdChar.id}/status`)
        .send({ status: 'active' })
        .expect(200);

      const updatedChar = response.body as Character;
      expect(updatedChar.status).toBe('active');
      expect(updatedChar.id).toBe(createdChar.id);
      expect(updatedChar.name).toBe(createdChar.name);
    });

    it('should update character status to inactive successfully', async () => {
      const createdChar = await createRandomUser(app);

      const response = await request(app.getHttpServer())
        .patch(`/characters/${createdChar.id}/status`)
        .send({ status: 'inactive' })
        .expect(200);

      const updatedChar = response.body as Character;
      expect(updatedChar.status).toBe('inactive');
      expect(updatedChar.id).toBe(createdChar.id);
    });

    it('should update character status to banned successfully', async () => {
      const createdChar = await createRandomUser(app);

      const response = await request(app.getHttpServer())
        .patch(`/characters/${createdChar.id}/status`)
        .send({ status: 'banned' })
        .expect(200);

      const updatedChar = response.body as Character;
      expect(updatedChar.status).toBe('banned');
      expect(updatedChar.id).toBe(createdChar.id);
    });

    it('should update character status to deleted successfully', async () => {
      const createdChar = await createRandomUser(app);

      const response = await request(app.getHttpServer())
        .patch(`/characters/${createdChar.id}/status`)
        .send({ status: 'deleted' })
        .expect(200);

      const updatedChar = response.body as Character;
      expect(updatedChar.status).toBe('deleted');
      expect(updatedChar.id).toBe(createdChar.id);
    });

    it('should fail to update status when character does not exist', () => {
      return request(app.getHttpServer())
        .patch('/characters/non-existent-id/status')
        .send({ status: 'active' })
        .expect(404)
        .expect((response) => {
          expect(response.body.message).toContain(
            'Character with id non-existent-id not found',
          );
        });
    });

    it('should fail to update status when status is invalid', async () => {
      const createdChar = await createRandomUser(app);

      return request(app.getHttpServer())
        .patch(`/characters/${createdChar.id}/status`)
        .send({ status: 'invalid_status' })
        .expect(400);
    });

    it('should fail to update status when status is empty', async () => {
      const createdChar = await createRandomUser(app);

      return request(app.getHttpServer())
        .patch(`/characters/${createdChar.id}/status`)
        .send({ status: '' })
        .expect(400);
    });

    it('should fail to update status when status is not provided', async () => {
      const createdChar = await createRandomUser(app);

      return request(app.getHttpServer())
        .patch(`/characters/${createdChar.id}/status`)
        .send({})
        .expect(400);
    });
  });

  describe('DELETE /characters/:id', () => {
    it('should delete a character', async () => {
      const createdChar = await createRandomUser(app);
      return request(app.getHttpServer())
        .delete(`/characters/${createdChar.id}`)
        .expect(200);
    });

    it('should verify character was deleted', async () => {
      const createdChar = await createRandomUser(app);

      await request(app.getHttpServer())
        .delete(`/characters/${createdChar.id}`)
        .expect(200);

      return request(app.getHttpServer())
        .get(`/characters/${createdChar.id}`)
        .expect(404);
    });

    it('should fail to delete non-existent character', async () => {
      return request(app.getHttpServer())
        .delete('/characters/non-existent-id')
        .expect(404);
    });
  });
});
