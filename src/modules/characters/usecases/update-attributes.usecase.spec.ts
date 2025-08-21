import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UpdateAttributesCharacterUsecase } from './update-attributes.usecase';
import { CharacterRepository } from '../repository/character.repository';
import { LoggerService } from '../../../shared/logger';
import { UpdateCharacterAttributesDto } from '../dto/update-attributes.dto';
import { Character } from '../domain/entities/character.entity';
import { CharacterStatus } from '../domain/value-objects/character-status.vo';

describe('UpdateAttributesCharacterUsecase', () => {
  let usecase: UpdateAttributesCharacterUsecase;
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
        UpdateAttributesCharacterUsecase,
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

    usecase = module.get<UpdateAttributesCharacterUsecase>(
      UpdateAttributesCharacterUsecase,
    );
    characterRepository = module.get(CharacterRepository);
  });

  describe('execute', () => {
    describe('when updating attributes with valid data', () => {
      it('should update single attribute', async () => {
        const updateDto: UpdateCharacterAttributesDto = { vitality: 15 };
        characterRepository.findOne.mockResolvedValue(mockCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(characterRepository.findOne).toHaveBeenCalledWith({
          where: { id: characterId },
        });
        expect(characterRepository.update).toHaveBeenCalledWith(
          characterId.toString(),
          expect.any(Object),
        );
        expect(result.vitality).toBe(15);
        expect(result.strength).toBe(8);
        expect(result.dexterity).toBe(6);
        expect(result.intelligence).toBe(4);
      });

      it('should update multiple attributes', async () => {
        const updateDto: UpdateCharacterAttributesDto = {
          vitality: 15,
          strength: 12,
          intelligence: 8,
        };
        characterRepository.findOne.mockResolvedValue(mockCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.vitality).toBe(15);
        expect(result.strength).toBe(12);
        expect(result.dexterity).toBe(6);
        expect(result.intelligence).toBe(8);
      });

      it('should update all attributes', async () => {
        const updateDto: UpdateCharacterAttributesDto = {
          vitality: 20,
          strength: 15,
          dexterity: 12,
          intelligence: 10,
        };
        characterRepository.findOne.mockResolvedValue(mockCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.vitality).toBe(20);
        expect(result.strength).toBe(15);
        expect(result.dexterity).toBe(12);
        expect(result.intelligence).toBe(10);
      });

      it('should preserve unchanged attributes', async () => {
        const updateDto: UpdateCharacterAttributesDto = { vitality: 15 };
        characterRepository.findOne.mockResolvedValue(mockCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.name).toBe(mockCharacter.name);
        expect(result.vocation).toBe(mockCharacter.vocation);
        expect(result.id).toBe(mockCharacter.id);
      });
    });

    describe('when character does not exist', () => {
      it('should throw NotFoundException', async () => {
        const updateDto: UpdateCharacterAttributesDto = { vitality: 15 };
        characterRepository.findOne.mockResolvedValue(null);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          new NotFoundException('Character not found'),
        );

        expect(characterRepository.update).not.toHaveBeenCalled();
      });
    });

    describe('when update data is invalid', () => {
      it('should throw BadRequestException for negative vitality', async () => {
        const updateDto: UpdateCharacterAttributesDto = { vitality: -1 };
        characterRepository.findOne.mockResolvedValue(mockCharacter);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          BadRequestException,
        );

        expect(characterRepository.update).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for negative strength', async () => {
        const updateDto: UpdateCharacterAttributesDto = { strength: -5 };
        characterRepository.findOne.mockResolvedValue(mockCharacter);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          BadRequestException,
        );
      });

      it('should throw BadRequestException for negative dexterity', async () => {
        const updateDto: UpdateCharacterAttributesDto = { dexterity: -3 };
        characterRepository.findOne.mockResolvedValue(mockCharacter);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          BadRequestException,
        );
      });

      it('should throw BadRequestException for negative intelligence', async () => {
        const updateDto: UpdateCharacterAttributesDto = { intelligence: -2 };
        characterRepository.findOne.mockResolvedValue(mockCharacter);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          BadRequestException,
        );
      });

      it('should throw BadRequestException for non-integer attributes', async () => {
        const updateDto: UpdateCharacterAttributesDto = { vitality: 10.5 };
        characterRepository.findOne.mockResolvedValue(mockCharacter);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          BadRequestException,
        );
      });
    });

    describe('boundary value testing', () => {
      it('should accept zero values for attributes', async () => {
        const updateDto: UpdateCharacterAttributesDto = {
          vitality: 0,
          strength: 0,
          dexterity: 0,
          intelligence: 0,
        };
        characterRepository.findOne.mockResolvedValue(mockCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.vitality).toBe(0);
        expect(result.strength).toBe(0);
        expect(result.dexterity).toBe(0);
        expect(result.intelligence).toBe(0);
      });

      it('should accept very high values for attributes', async () => {
        const updateDto: UpdateCharacterAttributesDto = {
          vitality: 999,
          strength: 999,
          dexterity: 999,
          intelligence: 999,
        };
        characterRepository.findOne.mockResolvedValue(mockCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.vitality).toBe(999);
        expect(result.strength).toBe(999);
        expect(result.dexterity).toBe(999);
        expect(result.intelligence).toBe(999);
      });
    });

    describe('partial updates', () => {
      it('should handle empty update object', async () => {
        const updateDto: UpdateCharacterAttributesDto = {};
        characterRepository.findOne.mockResolvedValue(mockCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.vitality).toBe(mockCharacter.attrs.vitality);
        expect(result.strength).toBe(mockCharacter.attrs.strength);
        expect(result.dexterity).toBe(mockCharacter.attrs.dexterity);
        expect(result.intelligence).toBe(mockCharacter.attrs.intelligence);
      });

      it('should handle undefined values in update object', async () => {
        const updateDto: UpdateCharacterAttributesDto = {
          vitality: 15,
          strength: undefined,
          dexterity: undefined,
          intelligence: undefined,
        };
        characterRepository.findOne.mockResolvedValue(mockCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.vitality).toBe(15);
        expect(result.strength).toBe(mockCharacter.attrs.strength);
        expect(result.dexterity).toBe(mockCharacter.attrs.dexterity);
        expect(result.intelligence).toBe(mockCharacter.attrs.intelligence);
      });
    });

    describe('different character types', () => {
      it('should update attributes for knight character', async () => {
        const knightCharacter = {
          ...mockCharacter,
          vocation: 'knight',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        const updateDto: UpdateCharacterAttributesDto = { strength: 20 };
        characterRepository.findOne.mockResolvedValue(knightCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.strength).toBe(20);
        expect(result.vocation).toBe('knight');
      });

      it('should update attributes for paladin character', async () => {
        const paladinCharacter = {
          ...mockCharacter,
          vocation: 'paladin',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        const updateDto: UpdateCharacterAttributesDto = { vitality: 25 };
        characterRepository.findOne.mockResolvedValue(paladinCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.vitality).toBe(25);
        expect(result.vocation).toBe('paladin');
      });

      it('should update attributes for mage character', async () => {
        const mageCharacter = {
          ...mockCharacter,
          vocation: 'mage',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        const updateDto: UpdateCharacterAttributesDto = { intelligence: 30 };
        characterRepository.findOne.mockResolvedValue(mageCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.intelligence).toBe(30);
        expect(result.vocation).toBe('mage');
      });
    });

    describe('repository error handling', () => {
      it('should propagate findOne repository errors', async () => {
        const updateDto: UpdateCharacterAttributesDto = { vitality: 15 };
        const repositoryError = new Error('Database connection failed');
        characterRepository.findOne.mockRejectedValue(repositoryError);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          repositoryError,
        );
      });

      it('should propagate update repository errors', async () => {
        const updateDto: UpdateCharacterAttributesDto = { vitality: 15 };
        characterRepository.findOne.mockResolvedValue(mockCharacter);
        const updateError = new Error('Update operation failed');
        characterRepository.update.mockRejectedValue(updateError);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          updateError,
        );
      });
    });

    describe('edge cases', () => {
      it('should handle empty string ID', async () => {
        const updateDto: UpdateCharacterAttributesDto = { vitality: 15 };
        characterRepository.findOne.mockResolvedValue(null);

        await expect(usecase.execute('', updateDto)).rejects.toThrow(
          NotFoundException,
        );
      });

      it('should handle null ID', async () => {
        const updateDto: UpdateCharacterAttributesDto = { vitality: 15 };
        characterRepository.findOne.mockResolvedValue(null);

        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        await expect(usecase.execute(null as any, updateDto)).rejects.toThrow(
          NotFoundException,
        );
      });
    });
  });
});
