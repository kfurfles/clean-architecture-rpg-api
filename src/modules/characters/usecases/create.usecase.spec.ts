/* eslint-disable @typescript-eslint/no-unused-vars */
import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CreateCharacterUsecase } from './create.usecase';
import { CharacterRepository } from '../repository/character.repository';
import { LoggerService } from '../../../shared/logger';
import { CreateCharacterDto } from '../dto/create.dto';
import { Character } from '../domain/entities/character.entity';
import { CharacterStatus } from '../domain/value-objects/character-status.vo';

describe('CreateCharacterUsecase', () => {
  let usecase: CreateCharacterUsecase;
  let characterRepository: jest.Mocked<CharacterRepository>;
  let eventEmitter: jest.Mocked<EventEmitter2>;
  let logger: jest.Mocked<LoggerService>;

  const validCreateDto: CreateCharacterDto = {
    name: 'Aragorn',
    vocation: 'knight',
    vitality: 10,
    strength: 8,
    dexterity: 6,
    intelligence: 4,
  };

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

  beforeEach(async () => {
    const mockRepository = {
      findOne: jest.fn(),
      save: jest.fn(),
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
        CreateCharacterUsecase,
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

    usecase = module.get<CreateCharacterUsecase>(CreateCharacterUsecase);
    characterRepository = module.get(CharacterRepository);
    eventEmitter = module.get(EventEmitter2);
    logger = module.get(LoggerService);
  });

  describe('execute', () => {
    describe('when creating a character with valid data', () => {
      it('should create and return a new character', async () => {
        characterRepository.findOne.mockResolvedValue(null);
        characterRepository.save.mockResolvedValue(mockCharacter);

        const result = await usecase.execute(validCreateDto);

        expect(characterRepository.findOne).toHaveBeenCalledWith({
          where: { name: 'Aragorn' },
        });
        expect(characterRepository.save).toHaveBeenCalled();
        expect(result).toEqual(mockCharacter);
      });

      it('should create character with ACTIVE status by default', async () => {
        characterRepository.findOne.mockResolvedValue(null);
        characterRepository.save.mockResolvedValue(mockCharacter);

        const result = await usecase.execute(validCreateDto);

        expect(result.status).toBe(CharacterStatus.ACTIVE);
      });

      it('should create character with all valid vocations', async () => {
        const vocations = ['knight', 'paladin', 'mage'];

        for (const vocation of vocations) {
          const dto = { ...validCreateDto, vocation, name: `Test-${vocation}` };
          const expectedCharacter: Character = {
            ...mockCharacter,
            vocation,
            name: `Test-${vocation}`,
            isActive: function (): boolean {
              throw new Error('Function not implemented.');
            },
            isDeleted: function (): boolean {
              throw new Error('Function not implemented.');
            },
            isBanned: function (): boolean {
              throw new Error('Function not implemented.');
            },
            isInactive: function (): boolean {
              throw new Error('Function not implemented.');
            },
          };

          characterRepository.findOne.mockResolvedValue(null);
          characterRepository.save.mockResolvedValue(expectedCharacter);

          const result = await usecase.execute(dto);

          expect(result.vocation).toBe(vocation);
        }
      });
    });

    describe('when character name already exists', () => {
      it('should throw BadRequestException', async () => {
        characterRepository.findOne.mockResolvedValue(mockCharacter);

        await expect(usecase.execute(validCreateDto)).rejects.toThrow(
          new BadRequestException('The name should be unique'),
        );

        expect(characterRepository.save).not.toHaveBeenCalled();
      });
    });

    describe('when character data is invalid', () => {
      it('should throw BadRequestException for invalid character name', async () => {
        characterRepository.findOne.mockResolvedValue(null);

        const invalidDto = { ...validCreateDto, name: 'Jo' };

        await expect(usecase.execute(invalidDto)).rejects.toThrow(
          BadRequestException,
        );

        expect(characterRepository.save).not.toHaveBeenCalled();
      });

      it('should throw BadRequestException for empty name', async () => {
        characterRepository.findOne.mockResolvedValue(null);

        const invalidDto = { ...validCreateDto, name: '' };

        await expect(usecase.execute(invalidDto)).rejects.toThrow(
          BadRequestException,
        );
      });

      it('should throw BadRequestException for invalid vocation', async () => {
        characterRepository.findOne.mockResolvedValue(null);

        const invalidDto = { ...validCreateDto, vocation: 'warrior' };

        await expect(usecase.execute(invalidDto)).rejects.toThrow(
          BadRequestException,
        );
      });

      it('should throw BadRequestException for negative attributes', async () => {
        characterRepository.findOne.mockResolvedValue(null);

        const invalidDto = { ...validCreateDto, vitality: -1 };

        await expect(usecase.execute(invalidDto)).rejects.toThrow(
          BadRequestException,
        );
      });

      it('should throw BadRequestException for non-integer attributes', async () => {
        characterRepository.findOne.mockResolvedValue(null);

        const invalidDto = { ...validCreateDto, strength: 5.5 };

        await expect(usecase.execute(invalidDto)).rejects.toThrow(
          BadRequestException,
        );
      });
    });

    describe('boundary value testing', () => {
      it('should accept minimum valid name length', async () => {
        characterRepository.findOne.mockResolvedValue(null);
        const expectedCharacter = {
          ...mockCharacter,
          name: 'ABC',
        } as Character;
        characterRepository.save.mockResolvedValue(expectedCharacter);

        const dto = { ...validCreateDto, name: 'ABC' };
        const result = await usecase.execute(dto);

        expect(result.name).toBe('ABC');
      });

      it('should accept zero values for all attributes', async () => {
        characterRepository.findOne.mockResolvedValue(null);
        const expectedCharacter = {
          ...mockCharacter,
          attrs: { vitality: 0, strength: 0, dexterity: 0, intelligence: 0 },
        } as Character;
        characterRepository.save.mockResolvedValue(expectedCharacter);

        const dto = {
          ...validCreateDto,
          vitality: 0,
          strength: 0,
          dexterity: 0,
          intelligence: 0,
        };

        const result = await usecase.execute(dto);

        expect(result.attrs).toEqual({
          vitality: 0,
          strength: 0,
          dexterity: 0,
          intelligence: 0,
        });
      });
    });

    describe('integration scenarios', () => {
      it('should handle repository errors gracefully', async () => {
        characterRepository.findOne.mockRejectedValue(
          new Error('Database error'),
        );

        await expect(usecase.execute(validCreateDto)).rejects.toThrow(
          'Database error',
        );
      });

      it('should handle save operation errors', async () => {
        characterRepository.findOne.mockResolvedValue(null);
        characterRepository.save.mockRejectedValue(new Error('Save failed'));

        await expect(usecase.execute(validCreateDto)).rejects.toThrow(
          'Save failed',
        );
      });
    });
  });
});
