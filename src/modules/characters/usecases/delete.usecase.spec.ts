import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DeleteCharacterUsecase } from './delete.usecase';
import { CharacterRepository } from '../repository/character.repository';
import { LoggerService } from '../../../shared/logger';
import { Character } from '../domain/entities/character.entity';
import { CharacterStatus } from '../domain/value-objects/character-status.vo';

describe('DeleteCharacterUsecase', () => {
  let usecase: DeleteCharacterUsecase;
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
      delete: jest.fn(),
    };

    const mockEventEmitter = {
      emit: jest.fn(),
    };

    const mockLogger = {
      info: jest.fn(),
      warn: jest.fn(),
      logCharacterOperation: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteCharacterUsecase,
        {
          provide: CharacterRepository,
          useValue: mockRepository,
        },
        {
          provide: EventEmitter2,
          useValue: mockEventEmitter,
        },
        {
          provide: LoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    usecase = module.get<DeleteCharacterUsecase>(DeleteCharacterUsecase);
    characterRepository = module.get(CharacterRepository);
  });

  describe('execute', () => {
    describe('when deleting an existing character', () => {
      it('should successfully delete the character', async () => {
        characterRepository.findOne.mockResolvedValue(mockCharacter);
        characterRepository.delete.mockResolvedValue();

        await usecase.execute(characterId);

        expect(characterRepository.findOne).toHaveBeenCalledWith({
          where: { id: characterId },
        });
        expect(characterRepository.delete).toHaveBeenCalledWith(characterId);
      });

      it('should delete character regardless of current status', async () => {
        const inactiveCharacter = {
          ...mockCharacter,
          status: CharacterStatus.INACTIVE,
          isActive: () => false,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => true,
        } as Character;
        characterRepository.findOne.mockResolvedValue(inactiveCharacter);
        characterRepository.delete.mockResolvedValue();

        await usecase.execute(characterId);

        expect(characterRepository.delete).toHaveBeenCalledWith(characterId);
      });

      it('should delete banned character', async () => {
        const bannedCharacter = {
          ...mockCharacter,
          status: CharacterStatus.BANNED,
          isActive: () => false,
          isDeleted: () => false,
          isBanned: () => true,
          isInactive: () => false,
        } as Character;
        characterRepository.findOne.mockResolvedValue(bannedCharacter);
        characterRepository.delete.mockResolvedValue();

        await usecase.execute(characterId);

        expect(characterRepository.delete).toHaveBeenCalledWith(characterId);
      });
    });

    describe('when character does not exist', () => {
      it('should throw NotFoundException', async () => {
        characterRepository.findOne.mockResolvedValue(null);

        await expect(usecase.execute(characterId)).rejects.toThrow(
          new NotFoundException('Character not found'),
        );

        expect(characterRepository.delete).not.toHaveBeenCalled();
      });

      it('should not call delete operation when character not found', async () => {
        characterRepository.findOne.mockResolvedValue(null);

        try {
          await usecase.execute(characterId);
        } catch {
          //
        }

        expect(characterRepository.delete).not.toHaveBeenCalled();
      });
    });

    describe('edge cases', () => {
      it('should handle empty string ID', async () => {
        characterRepository.findOne.mockResolvedValue(null);

        await expect(usecase.execute('')).rejects.toThrow(NotFoundException);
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
    });

    describe('repository error handling', () => {
      it('should propagate findOne repository errors', async () => {
        const repositoryError = new Error('Database connection failed');
        characterRepository.findOne.mockRejectedValue(repositoryError);

        await expect(usecase.execute(characterId)).rejects.toThrow(
          repositoryError,
        );
      });

      it('should propagate delete repository errors', async () => {
        characterRepository.findOne.mockResolvedValue(mockCharacter);
        const deleteError = new Error('Delete operation failed');
        characterRepository.delete.mockRejectedValue(deleteError);

        await expect(usecase.execute(characterId)).rejects.toThrow(deleteError);
      });
    });

    describe('different character types', () => {
      it('should delete knight character', async () => {
        const knightCharacter = {
          ...mockCharacter,
          vocation: 'knight',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        characterRepository.findOne.mockResolvedValue(knightCharacter);
        characterRepository.delete.mockResolvedValue();

        await usecase.execute(characterId);

        expect(characterRepository.delete).toHaveBeenCalledWith(characterId);
      });

      it('should delete paladin character', async () => {
        const paladinCharacter = {
          ...mockCharacter,
          vocation: 'paladin',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        characterRepository.findOne.mockResolvedValue(paladinCharacter);
        characterRepository.delete.mockResolvedValue();

        await usecase.execute(characterId);

        expect(characterRepository.delete).toHaveBeenCalledWith(characterId);
      });

      it('should delete mage character', async () => {
        const mageCharacter = {
          ...mockCharacter,
          vocation: 'mage',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        characterRepository.findOne.mockResolvedValue(mageCharacter);
        characterRepository.delete.mockResolvedValue();

        await usecase.execute(characterId);

        expect(characterRepository.delete).toHaveBeenCalledWith(characterId);
      });
    });
  });
});
