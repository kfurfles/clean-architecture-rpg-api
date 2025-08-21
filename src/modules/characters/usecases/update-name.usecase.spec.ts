import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UpdateNameCharacterUsecase } from './update-name.usecase';
import { CharacterRepository } from '../repository/character.repository';
import { LoggerService } from '../../../shared/logger';
import { UpdateCharacterNameDto } from '../dto/update-name.dto';
import { Character } from '../domain/entities/character.entity';
import { CharacterStatus } from '../domain/value-objects/character-status.vo';

describe('UpdateNameCharacterUsecase', () => {
  let usecase: UpdateNameCharacterUsecase;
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
      update: jest.fn(),
    };

    const mockEventEmitter = {
      emit: jest.fn(),
    };

    const mockLogger = {
      info: jest.fn(),
      warn: jest.fn(),
      logValidationError: jest.fn(),
      logCharacterOperation: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateNameCharacterUsecase,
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

    usecase = module.get<UpdateNameCharacterUsecase>(
      UpdateNameCharacterUsecase,
    );
    characterRepository = module.get(CharacterRepository);
  });

  describe('execute', () => {
    describe('when updating name with valid data', () => {
      it('should update character name successfully', async () => {
        const updateDto: UpdateCharacterNameDto = { name: 'NewName' };
        characterRepository.findOne
          .mockResolvedValueOnce(mockCharacter)
          .mockResolvedValueOnce(null);
        const updatedMockCharacter = {
          ...mockCharacter,
          name: 'NewName',
        } as Character;
        characterRepository.update.mockResolvedValue(updatedMockCharacter);

        const result = await usecase.execute(characterId, updateDto);

        expect(characterRepository.findOne).toHaveBeenCalledWith({
          where: { id: characterId },
        });
        expect(characterRepository.findOne).toHaveBeenCalledWith({
          where: { name: 'NewName' },
        });
        expect(characterRepository.update).toHaveBeenCalledWith(
          characterId,
          expect.any(Object),
        );
        expect(result.name).toBe('NewName');
      });

      it('should preserve other character properties', async () => {
        const updateDto: UpdateCharacterNameDto = { name: 'NewName' };
        characterRepository.findOne
          .mockResolvedValueOnce(mockCharacter)
          .mockResolvedValueOnce(null);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.vocation).toBe(mockCharacter.vocation);
        expect(result.attrs).toEqual(mockCharacter.attrs);
        expect(result.status).toBe(mockCharacter.status);
        expect(result.id).toBe(mockCharacter.id);
      });

      it('should update name for different character types', async () => {
        const mageCharacter = {
          ...mockCharacter,
          vocation: 'mage',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        const updateDto: UpdateCharacterNameDto = { name: 'Gandalf' };
        characterRepository.findOne
          .mockResolvedValueOnce(mageCharacter)
          .mockResolvedValueOnce(null);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.name).toBe('Gandalf');
        expect(result.vocation).toBe('mage');
      });
    });

    describe('when character does not exist', () => {
      it('should throw NotFoundException when character not found', async () => {
        const updateDto: UpdateCharacterNameDto = { name: 'NewName' };
        characterRepository.findOne.mockResolvedValue(null);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          new NotFoundException('Character not found'),
        );

        expect(characterRepository.update).not.toHaveBeenCalled();
      });
    });

    describe('when name already exists', () => {
      it('should throw NotFoundException when name is taken by another character', async () => {
        const existingCharacter = {
          ...mockCharacter,
          id: 'different-id',
          name: 'ExistingName',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        const updateDto: UpdateCharacterNameDto = { name: 'ExistingName' };

        characterRepository.findOne
          .mockResolvedValueOnce(mockCharacter)
          .mockResolvedValueOnce(existingCharacter);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          new BadRequestException('The name should be unique'),
        );

        expect(characterRepository.update).not.toHaveBeenCalled();
      });

      it('should allow updating to the same name (no change)', async () => {
        const updateDto: UpdateCharacterNameDto = { name: mockCharacter.name };
        characterRepository.findOne
          .mockResolvedValueOnce(mockCharacter)
          .mockResolvedValueOnce(null);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.name).toBe(mockCharacter.name);
      });
    });

    describe('when name data is invalid', () => {
      it('should throw BadRequestException for names shorter than 3 characters', async () => {
        const updateDto: UpdateCharacterNameDto = { name: 'Jo' };
        characterRepository.findOne
          .mockResolvedValueOnce(mockCharacter)
          .mockResolvedValueOnce(null);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          BadRequestException,
        );

        expect(characterRepository.update).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for empty name', async () => {
        const updateDto: UpdateCharacterNameDto = { name: '' };
        characterRepository.findOne
          .mockResolvedValueOnce(mockCharacter)
          .mockResolvedValueOnce(null);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          BadRequestException,
        );
      });
    });

    describe('boundary value testing', () => {
      it('should accept minimum valid name length', async () => {
        const updateDto: UpdateCharacterNameDto = { name: 'ABC' };
        characterRepository.findOne
          .mockResolvedValueOnce(mockCharacter)
          .mockResolvedValueOnce(null);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.name).toBe('ABC');
      });

      it('should accept long names', async () => {
        const longName = 'A'.repeat(100);
        const updateDto: UpdateCharacterNameDto = { name: longName };
        characterRepository.findOne
          .mockResolvedValueOnce(mockCharacter)
          .mockResolvedValueOnce(null);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.name).toBe(longName);
      });
    });

    describe('different character statuses', () => {
      it('should update name for active character', async () => {
        const activeCharacter = {
          ...mockCharacter,
          status: CharacterStatus.ACTIVE,
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        const updateDto: UpdateCharacterNameDto = { name: 'NewName' };
        characterRepository.findOne
          .mockResolvedValueOnce(activeCharacter)
          .mockResolvedValueOnce(null);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.name).toBe('NewName');
        expect(result.status).toBe(CharacterStatus.ACTIVE);
      });

      it('should update name for inactive character', async () => {
        const inactiveCharacter = {
          ...mockCharacter,
          status: CharacterStatus.INACTIVE,
          isActive: () => false,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => true,
        } as Character;
        const updateDto: UpdateCharacterNameDto = { name: 'NewName' };
        characterRepository.findOne
          .mockResolvedValueOnce(inactiveCharacter)
          .mockResolvedValueOnce(null);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.name).toBe('NewName');
        expect(result.status).toBe(CharacterStatus.INACTIVE);
      });

      it('should update name for banned character', async () => {
        const bannedCharacter = {
          ...mockCharacter,
          status: CharacterStatus.BANNED,
          isActive: () => false,
          isDeleted: () => false,
          isBanned: () => true,
          isInactive: () => false,
        } as Character;
        const updateDto: UpdateCharacterNameDto = { name: 'NewName' };
        characterRepository.findOne
          .mockResolvedValueOnce(bannedCharacter)
          .mockResolvedValueOnce(null);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.name).toBe('NewName');
        expect(result.status).toBe(CharacterStatus.BANNED);
      });
    });

    describe('repository error handling', () => {
      it('should propagate findOne repository errors', async () => {
        const updateDto: UpdateCharacterNameDto = { name: 'NewName' };
        const repositoryError = new Error('Database connection failed');
        characterRepository.findOne.mockRejectedValue(repositoryError);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          repositoryError,
        );
      });

      it('should propagate update repository errors', async () => {
        const updateDto: UpdateCharacterNameDto = { name: 'NewName' };
        characterRepository.findOne
          .mockResolvedValueOnce(mockCharacter)
          .mockResolvedValueOnce(null);
        const updateError = new Error('Update operation failed');
        characterRepository.update.mockRejectedValue(updateError);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          updateError,
        );
      });

      it('should handle error on name uniqueness check', async () => {
        const updateDto: UpdateCharacterNameDto = { name: 'NewName' };
        const repositoryError = new Error('Database error during name check');
        characterRepository.findOne
          .mockResolvedValueOnce(mockCharacter)
          .mockRejectedValueOnce(repositoryError);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          repositoryError,
        );
      });
    });

    describe('edge cases', () => {
      it('should handle empty string ID', async () => {
        const updateDto: UpdateCharacterNameDto = { name: 'NewName' };
        characterRepository.findOne.mockResolvedValue(null);

        await expect(usecase.execute('', updateDto)).rejects.toThrow(
          NotFoundException,
        );
      });

      it('should handle null ID', async () => {
        const updateDto: UpdateCharacterNameDto = { name: 'NewName' };
        characterRepository.findOne.mockResolvedValue(null);

        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        await expect(usecase.execute(null as any, updateDto)).rejects.toThrow(
          NotFoundException,
        );
      });

      it('should handle special characters in name', async () => {
        const updateDto: UpdateCharacterNameDto = { name: 'Aragorn-123' };
        characterRepository.findOne
          .mockResolvedValueOnce(mockCharacter)
          .mockResolvedValueOnce(null);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.name).toBe('Aragorn-123');
      });
    });

    describe('name uniqueness logic', () => {
      it('should check uniqueness correctly for different characters', async () => {
        const updateDto: UpdateCharacterNameDto = { name: 'ExistingName' };
        const otherCharacter = {
          ...mockCharacter,
          id: 'other-id',
          name: 'ExistingName',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;

        characterRepository.findOne
          .mockResolvedValueOnce(mockCharacter)
          .mockResolvedValueOnce(otherCharacter);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          'The name should be unique',
        );
      });

      it('should allow name update when no other character has the name', async () => {
        const updateDto: UpdateCharacterNameDto = { name: 'UniqueName' };
        characterRepository.findOne
          .mockResolvedValueOnce(mockCharacter)
          .mockResolvedValueOnce(null);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.name).toBe('UniqueName');
      });
    });
  });
});
