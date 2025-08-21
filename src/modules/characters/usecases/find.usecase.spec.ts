import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { FindCharacterUsecase } from './find.usecase';
import { CharacterRepository } from '../repository/character.repository';
import { Character } from '../domain/entities/character.entity';
import { CharacterStatus } from '../domain/value-objects/character-status.vo';
import { LoggerService } from 'src/shared/logger/logger.service';

describe('FindCharacterUsecase', () => {
  let usecase: FindCharacterUsecase;
  let characterRepository: jest.Mocked<CharacterRepository>;

  const mockCharacter = {
    id: 'test-id',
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

  const characterId = 'test-character-id';

  beforeEach(async () => {
    const mockRepository = {
      findOne: jest.fn(),
    };

    const mockLogger = {
      info: jest.fn(),
      warn: jest.fn(),
      logValidationError: jest.fn(),
      logCharacterOperation: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FindCharacterUsecase,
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

    usecase = module.get<FindCharacterUsecase>(FindCharacterUsecase);
    characterRepository = module.get(CharacterRepository);
  });

  describe('execute', () => {
    describe('when character exists', () => {
      it('should return the character', async () => {
        characterRepository.findOne.mockResolvedValue(mockCharacter);

        const result = await usecase.execute(characterId);

        expect(characterRepository.findOne).toHaveBeenCalledWith({
          where: { id: characterId },
        });
        expect(result).toEqual(mockCharacter);
      });

      it('should return active character', async () => {
        const activeCharacter = {
          ...mockCharacter,
          status: CharacterStatus.ACTIVE,
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        characterRepository.findOne.mockResolvedValue(activeCharacter);

        const result = await usecase.execute(characterId);

        expect(result.status).toBe(CharacterStatus.ACTIVE);
      });

      it('should return inactive character', async () => {
        const inactiveCharacter = {
          ...mockCharacter,
          status: CharacterStatus.INACTIVE,
          isActive: () => false,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => true,
        } as Character;
        characterRepository.findOne.mockResolvedValue(inactiveCharacter);

        const result = await usecase.execute(characterId);

        expect(result.status).toBe(CharacterStatus.INACTIVE);
      });

      it('should return banned character', async () => {
        const bannedCharacter = {
          ...mockCharacter,
          status: CharacterStatus.BANNED,
          isActive: () => false,
          isDeleted: () => false,
          isBanned: () => true,
          isInactive: () => false,
        } as Character;
        characterRepository.findOne.mockResolvedValue(bannedCharacter);

        const result = await usecase.execute(characterId);

        expect(result.status).toBe(CharacterStatus.BANNED);
      });

      it('should return knight character', async () => {
        const knightCharacter = {
          ...mockCharacter,
          vocation: 'knight',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        characterRepository.findOne.mockResolvedValue(knightCharacter);

        const result = await usecase.execute(characterId);

        expect(result.vocation).toBe('knight');
      });

      it('should return paladin character', async () => {
        const paladinCharacter = {
          ...mockCharacter,
          vocation: 'paladin',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        characterRepository.findOne.mockResolvedValue(paladinCharacter);

        const result = await usecase.execute(characterId);

        expect(result.vocation).toBe('paladin');
      });

      it('should return mage character', async () => {
        const mageCharacter = {
          ...mockCharacter,
          vocation: 'mage',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        characterRepository.findOne.mockResolvedValue(mageCharacter);

        const result = await usecase.execute(characterId);

        expect(result.vocation).toBe('mage');
      });
    });

    describe('when character does not exist', () => {
      it('should throw NotFoundException', async () => {
        characterRepository.findOne.mockResolvedValue(null);

        await expect(usecase.execute(characterId)).rejects.toThrow(
          new NotFoundException('Character not found'),
        );
      });

      it('should throw NotFoundException with specific message', async () => {
        characterRepository.findOne.mockResolvedValue(null);

        await expect(usecase.execute(characterId)).rejects.toThrow(
          'Character not found',
        );
      });
    });

    describe('edge cases', () => {
      it('should handle empty string ID', async () => {
        characterRepository.findOne.mockResolvedValue(null);

        await expect(usecase.execute('')).rejects.toThrow(NotFoundException);

        expect(characterRepository.findOne).toHaveBeenCalledWith({
          where: { id: '' },
        });
      });

      it('should handle undefined ID', async () => {
        characterRepository.findOne.mockResolvedValue(null);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        await expect(usecase.execute(undefined as any)).rejects.toThrow(
          NotFoundException,
        );
      });

      it('should handle null ID', async () => {
        characterRepository.findOne.mockResolvedValue(null);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        await expect(usecase.execute(null as any)).rejects.toThrow(
          NotFoundException,
        );
      });

      it('should handle very long ID', async () => {
        const longId = 'a'.repeat(1000);
        characterRepository.findOne.mockResolvedValue(null);

        await expect(usecase.execute(longId)).rejects.toThrow(
          NotFoundException,
        );

        expect(characterRepository.findOne).toHaveBeenCalledWith({
          where: { id: longId },
        });
      });
    });

    describe('repository error handling', () => {
      it('should propagate repository errors', async () => {
        const repositoryError = new Error('Database connection failed');
        characterRepository.findOne.mockRejectedValue(repositoryError);

        await expect(usecase.execute(characterId)).rejects.toThrow(
          repositoryError,
        );
      });

      it('should handle timeout errors', async () => {
        const timeoutError = new Error('Query timeout');
        characterRepository.findOne.mockRejectedValue(timeoutError);

        await expect(usecase.execute(characterId)).rejects.toThrow(
          timeoutError,
        );
      });
    });

    describe('character with different attributes', () => {
      it('should return character with zero attributes', async () => {
        const zeroStatsCharacter = {
          ...mockCharacter,
          attrs: { vitality: 0, strength: 0, dexterity: 0, intelligence: 0 },
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        characterRepository.findOne.mockResolvedValue(zeroStatsCharacter);

        const result = await usecase.execute(characterId);

        expect(result.attrs).toEqual({
          vitality: 0,
          strength: 0,
          dexterity: 0,
          intelligence: 0,
        });
      });

      it('should return character with high attributes', async () => {
        const highStatsCharacter = {
          ...mockCharacter,
          attrs: {
            vitality: 999,
            strength: 999,
            dexterity: 999,
            intelligence: 999,
          },
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        characterRepository.findOne.mockResolvedValue(highStatsCharacter);

        const result = await usecase.execute(characterId);

        expect(result.attrs).toEqual({
          vitality: 999,
          strength: 999,
          dexterity: 999,
          intelligence: 999,
        });
      });
    });
  });
});
