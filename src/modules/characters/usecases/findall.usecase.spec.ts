import { Test, TestingModule } from '@nestjs/testing';
import { FindAllCharactersUsecase } from './findall.usecase';
import { CharacterRepository } from '../repository/character.repository';
import { Character } from '../domain/entities/character.entity';
import { CharacterStatus } from '../domain/value-objects/character-status.vo';
import { PaginationDto } from '../dto/pagination.dto';
import { PaginatedResponse } from '../../../shared/types/paginated-response.type';
import { LoggerService } from 'src/shared/logger/logger.service';

describe('FindAllCharactersUsecase', () => {
  let usecase: FindAllCharactersUsecase;
  let characterRepository: jest.Mocked<CharacterRepository>;

  const mockCharacter1 = {
    id: 'test-id-1',
    name: 'Aragorn',
    vocation: 'knight',
    attrs: {
      vitality: 10,
      strength: 8,
      dexterity: 6,
      intelligence: 4,
    },
    status: CharacterStatus.ACTIVE,
    isActive: () => true,
    isDeleted: () => false,
    isBanned: () => false,
    isInactive: () => false,
  } as Character;

  const mockCharacter2 = {
    id: 'test-id-2',
    name: 'Gandalf',
    vocation: 'mage',
    attrs: {
      vitality: 5,
      strength: 3,
      dexterity: 7,
      intelligence: 15,
    },
    status: CharacterStatus.ACTIVE,
    isActive: () => true,
    isDeleted: () => false,
    isBanned: () => false,
    isInactive: () => false,
  } as Character;

  const mockCharacter3 = {
    id: 'test-id-3',
    name: 'Legolas',
    vocation: 'paladin',
    attrs: {
      vitality: 8,
      strength: 6,
      dexterity: 12,
      intelligence: 7,
    },
    status: CharacterStatus.INACTIVE,
    isActive: () => false,
    isDeleted: () => false,
    isBanned: () => false,
    isInactive: () => true,
  } as Character;

  beforeEach(async () => {
    const mockRepository = {
      findAllPaginated: jest.fn(),
    };

    const mockLogger = {
      info: jest.fn(),
      warn: jest.fn(),
      logValidationError: jest.fn(),
      logCharacterOperation: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FindAllCharactersUsecase,
        {
          provide: CharacterRepository,
          useValue: mockRepository,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    usecase = module.get<FindAllCharactersUsecase>(FindAllCharactersUsecase);
    characterRepository = module.get(CharacterRepository);
  });

  describe('execute', () => {
    describe('when characters exist', () => {
      it('should return paginated characters with default parameters', async () => {
        const mockCharacters = [mockCharacter1, mockCharacter2, mockCharacter3];
        const mockPaginatedResponse: PaginatedResponse<Character> = {
          data: mockCharacters,
          meta: {
            total: 3,
            page: 1,
            limit: 10,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        };

        characterRepository.findAllPaginated.mockResolvedValue(
          mockPaginatedResponse,
        );

        const result = await usecase.execute();

        expect(characterRepository.findAllPaginated).toHaveBeenCalledWith({
          page: 1,
          limit: 10,
          skip: 0,
        });
        expect(result).toEqual(mockPaginatedResponse);
        expect(result.data).toHaveLength(3);
        expect(result.meta.page).toBe(1);
        expect(result.meta.limit).toBe(10);
      });

      it('should return paginated characters with custom parameters', async () => {
        const paginationDto: PaginationDto = { page: 2, limit: 5 };
        const mockCharacters = [mockCharacter1];
        const mockPaginatedResponse: PaginatedResponse<Character> = {
          data: mockCharacters,
          meta: {
            total: 15,
            page: 2,
            limit: 5,
            totalPages: 3,
            hasNextPage: true,
            hasPreviousPage: true,
          },
        };

        characterRepository.findAllPaginated.mockResolvedValue(
          mockPaginatedResponse,
        );

        const result = await usecase.execute(paginationDto);

        expect(characterRepository.findAllPaginated).toHaveBeenCalledWith({
          page: 2,
          limit: 5,
          skip: 5, // (page - 1) * limit = (2 - 1) * 5
        });
        expect(result).toEqual(mockPaginatedResponse);
        expect(result.meta.page).toBe(2);
        expect(result.meta.limit).toBe(5);
        expect(result.meta.hasNextPage).toBe(true);
        expect(result.meta.hasPreviousPage).toBe(true);
      });

      it('should return characters with different statuses', async () => {
        const activeCharacter = {
          ...mockCharacter1,
          status: CharacterStatus.ACTIVE,
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        const inactiveCharacter = {
          ...mockCharacter2,
          status: CharacterStatus.INACTIVE,
          isActive: () => false,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => true,
        } as Character;
        const bannedCharacter = {
          ...mockCharacter3,
          status: CharacterStatus.BANNED,
          isActive: () => false,
          isDeleted: () => false,
          isBanned: () => true,
          isInactive: () => false,
        } as Character;

        const mockCharacters = [
          activeCharacter,
          inactiveCharacter,
          bannedCharacter,
        ];
        const mockPaginatedResponse: PaginatedResponse<Character> = {
          data: mockCharacters,
          meta: {
            total: 3,
            page: 1,
            limit: 10,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        };

        characterRepository.findAllPaginated.mockResolvedValue(
          mockPaginatedResponse,
        );

        const result = await usecase.execute();

        expect(result.data).toHaveLength(3);
        expect(result.data[0].status).toBe(CharacterStatus.ACTIVE);
        expect(result.data[1].status).toBe(CharacterStatus.INACTIVE);
        expect(result.data[2].status).toBe(CharacterStatus.BANNED);
      });

      it('should return characters with different vocations', async () => {
        const knightCharacter = {
          ...mockCharacter1,
          vocation: 'knight',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        const mageCharacter = {
          ...mockCharacter2,
          vocation: 'mage',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        const paladinCharacter = {
          ...mockCharacter3,
          vocation: 'paladin',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;

        const mockCharacters = [
          knightCharacter,
          mageCharacter,
          paladinCharacter,
        ];
        const mockPaginatedResponse: PaginatedResponse<Character> = {
          data: mockCharacters,
          meta: {
            total: 3,
            page: 1,
            limit: 10,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        };

        characterRepository.findAllPaginated.mockResolvedValue(
          mockPaginatedResponse,
        );

        const result = await usecase.execute();

        expect(result.data).toHaveLength(3);
        expect(result.data[0].vocation).toBe('knight');
        expect(result.data[1].vocation).toBe('mage');
        expect(result.data[2].vocation).toBe('paladin');
      });
    });

    describe('when no characters exist', () => {
      it('should return empty paginated response', async () => {
        const mockEmptyResponse: PaginatedResponse<Character> = {
          data: [],
          meta: {
            total: 0,
            page: 1,
            limit: 10,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        };

        characterRepository.findAllPaginated.mockResolvedValue(
          mockEmptyResponse,
        );

        const result = await usecase.execute();

        expect(characterRepository.findAllPaginated).toHaveBeenCalledWith({
          page: 1,
          limit: 10,
          skip: 0,
        });
        expect(result).toEqual(mockEmptyResponse);
        expect(result.data).toHaveLength(0);
        expect(result.meta.total).toBe(0);
      });
    });

    describe('character data integrity', () => {
      it('should return characters with all required properties', async () => {
        const mockPaginatedResponse: PaginatedResponse<Character> = {
          data: [mockCharacter1],
          meta: {
            total: 1,
            page: 1,
            limit: 10,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        };

        characterRepository.findAllPaginated.mockResolvedValue(
          mockPaginatedResponse,
        );

        const result = await usecase.execute();
        const character = result.data[0];

        expect(character).toHaveProperty('id');
        expect(character).toHaveProperty('name');
        expect(character).toHaveProperty('vocation');
        expect(character).toHaveProperty('attrs');
        expect(character).toHaveProperty('status');

        expect(character.attrs).toHaveProperty('vitality');
        expect(character.attrs).toHaveProperty('strength');
        expect(character.attrs).toHaveProperty('dexterity');
        expect(character.attrs).toHaveProperty('intelligence');
      });

      it('should return characters with correct attribute types', async () => {
        const mockPaginatedResponse: PaginatedResponse<Character> = {
          data: [mockCharacter1],
          meta: {
            total: 1,
            page: 1,
            limit: 10,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        };

        characterRepository.findAllPaginated.mockResolvedValue(
          mockPaginatedResponse,
        );

        const result = await usecase.execute();
        const character = result.data[0];

        expect(typeof character.id).toBe('string');
        expect(typeof character.name).toBe('string');
        expect(typeof character.vocation).toBe('string');
        expect(typeof character.attrs.vitality).toBe('number');
        expect(typeof character.attrs.strength).toBe('number');
        expect(typeof character.attrs.dexterity).toBe('number');
        expect(typeof character.attrs.intelligence).toBe('number');
      });
    });

    describe('repository error handling', () => {
      it('should propagate repository errors', async () => {
        const repositoryError = new Error('Database connection failed');
        characterRepository.findAllPaginated.mockRejectedValue(repositoryError);

        await expect(usecase.execute()).rejects.toThrow(repositoryError);
      });

      it('should handle timeout errors', async () => {
        const timeoutError = new Error('Query timeout');
        characterRepository.findAllPaginated.mockRejectedValue(timeoutError);

        await expect(usecase.execute()).rejects.toThrow(timeoutError);
      });

      it('should handle network errors', async () => {
        const networkError = new Error('Network error');
        characterRepository.findAllPaginated.mockRejectedValue(networkError);

        await expect(usecase.execute()).rejects.toThrow(networkError);
      });
    });

    describe('pagination edge cases', () => {
      it('should handle large total with pagination', async () => {
        const paginationDto: PaginationDto = { page: 1, limit: 5 };
        const firstPageCharacters = Array.from({ length: 5 }, (_, index) => ({
          ...mockCharacter1,
          id: `test-id-${index}`,
          name: `Character${index}`,
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        })) as Character[];

        const mockPaginatedResponse: PaginatedResponse<Character> = {
          data: firstPageCharacters,
          meta: {
            total: 100,
            page: 1,
            limit: 5,
            totalPages: 20,
            hasNextPage: true,
            hasPreviousPage: false,
          },
        };

        characterRepository.findAllPaginated.mockResolvedValue(
          mockPaginatedResponse,
        );

        const result = await usecase.execute(paginationDto);

        expect(result.data).toHaveLength(5);
        expect(result.meta.total).toBe(100);
        expect(result.meta.totalPages).toBe(20);
        expect(result.meta.hasNextPage).toBe(true);
        expect(result.data[0].name).toBe('Character0');
        expect(result.data[4].name).toBe('Character4');
      });

      it('should handle last page correctly', async () => {
        const paginationDto: PaginationDto = { page: 3, limit: 5 };
        const lastPageCharacters = Array.from({ length: 2 }, (_, index) => ({
          ...mockCharacter1,
          id: `test-id-${index + 10}`,
          name: `Character${index + 10}`,
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        })) as Character[];

        const mockPaginatedResponse: PaginatedResponse<Character> = {
          data: lastPageCharacters,
          meta: {
            total: 12,
            page: 3,
            limit: 5,
            totalPages: 3,
            hasNextPage: false,
            hasPreviousPage: true,
          },
        };

        characterRepository.findAllPaginated.mockResolvedValue(
          mockPaginatedResponse,
        );

        const result = await usecase.execute(paginationDto);

        expect(characterRepository.findAllPaginated).toHaveBeenCalledWith({
          page: 3,
          limit: 5,
          skip: 10, // (3 - 1) * 5
        });
        expect(result.data).toHaveLength(2);
        expect(result.meta.hasNextPage).toBe(false);
        expect(result.meta.hasPreviousPage).toBe(true);
      });
    });

    describe('boundary values', () => {
      it('should return characters with zero attributes', async () => {
        const zeroStatsCharacter = {
          ...mockCharacter1,
          attrs: { vitality: 0, strength: 0, dexterity: 0, intelligence: 0 },
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;

        const mockPaginatedResponse: PaginatedResponse<Character> = {
          data: [zeroStatsCharacter],
          meta: {
            total: 1,
            page: 1,
            limit: 10,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        };

        characterRepository.findAllPaginated.mockResolvedValue(
          mockPaginatedResponse,
        );

        const result = await usecase.execute();

        expect(result.data[0].attrs).toEqual({
          vitality: 0,
          strength: 0,
          dexterity: 0,
          intelligence: 0,
        });
      });

      it('should return characters with minimum valid names', async () => {
        const shortNameCharacter = {
          ...mockCharacter1,
          name: 'ABC',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;

        const mockPaginatedResponse: PaginatedResponse<Character> = {
          data: [shortNameCharacter],
          meta: {
            total: 1,
            page: 1,
            limit: 10,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        };

        characterRepository.findAllPaginated.mockResolvedValue(
          mockPaginatedResponse,
        );

        const result = await usecase.execute();

        expect(result.data[0].name).toBe('ABC');
      });
    });

    describe('execution consistency', () => {
      it('should return consistent results on multiple calls', async () => {
        const mockCharacters = [mockCharacter1, mockCharacter2];
        const mockPaginatedResponse: PaginatedResponse<Character> = {
          data: mockCharacters,
          meta: {
            total: 2,
            page: 1,
            limit: 10,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        };

        characterRepository.findAllPaginated.mockResolvedValue(
          mockPaginatedResponse,
        );

        const result1 = await usecase.execute();
        const result2 = await usecase.execute();

        expect(result1).toEqual(result2);
        expect(characterRepository.findAllPaginated).toHaveBeenCalledTimes(2);
      });

      it('should handle different pagination parameters consistently', async () => {
        const page1Response: PaginatedResponse<Character> = {
          data: [mockCharacter1],
          meta: {
            total: 2,
            page: 1,
            limit: 1,
            totalPages: 2,
            hasNextPage: true,
            hasPreviousPage: false,
          },
        };

        const page2Response: PaginatedResponse<Character> = {
          data: [mockCharacter2],
          meta: {
            total: 2,
            page: 2,
            limit: 1,
            totalPages: 2,
            hasNextPage: false,
            hasPreviousPage: true,
          },
        };

        characterRepository.findAllPaginated
          .mockResolvedValueOnce(page1Response)
          .mockResolvedValueOnce(page2Response);

        const result1 = await usecase.execute({ page: 1, limit: 1 });
        const result2 = await usecase.execute({ page: 2, limit: 1 });

        expect(result1.meta.page).toBe(1);
        expect(result2.meta.page).toBe(2);
        expect(result1.data[0].id).toBe(mockCharacter1.id);
        expect(result2.data[0].id).toBe(mockCharacter2.id);
      });
    });
  });
});
