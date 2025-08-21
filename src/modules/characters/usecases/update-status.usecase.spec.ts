/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UpdateStatusCharacterUsecase } from './update-status.usecase';
import { CharacterRepository } from '../repository/character.repository';
import { LoggerService } from '../../../shared/logger';
import { UpdateCharacterStatusDto } from '../dto/update-status.dto';
import { Character } from '../domain/entities/character.entity';
import { CharacterStatus } from '../domain/value-objects/character-status.vo';

describe('UpdateStatusCharacterUsecase', () => {
  let usecase: UpdateStatusCharacterUsecase;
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
        UpdateStatusCharacterUsecase,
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

    usecase = module.get<UpdateStatusCharacterUsecase>(
      UpdateStatusCharacterUsecase,
    );
    characterRepository = module.get(CharacterRepository);
  });

  describe('execute', () => {
    describe('when updating status with valid data', () => {
      it('should update character status to INACTIVE', async () => {
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.INACTIVE,
        };
        characterRepository.findOne.mockResolvedValue(mockCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(characterRepository.findOne).toHaveBeenCalledWith({
          where: { id: characterId },
        });
        expect(characterRepository.update).toHaveBeenCalledWith(
          characterId,
          expect.any(Object),
        );
        expect(result.status).toBe(CharacterStatus.INACTIVE);
      });

      it('should update character status to BANNED', async () => {
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.BANNED,
        };
        characterRepository.findOne.mockResolvedValue(mockCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.status).toBe(CharacterStatus.BANNED);
      });

      it('should update character status to DELETED', async () => {
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.DELETED,
        };
        characterRepository.findOne.mockResolvedValue(mockCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.status).toBe(CharacterStatus.DELETED);
      });

      it('should update character status back to ACTIVE', async () => {
        const inactiveCharacter = {
          ...mockCharacter,
          status: CharacterStatus.INACTIVE,
          isActive: () => false,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => true,
        } as Character;
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.ACTIVE,
        };
        characterRepository.findOne.mockResolvedValue(inactiveCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.status).toBe(CharacterStatus.ACTIVE);
      });

      it('should preserve other character properties', async () => {
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.INACTIVE,
        };
        characterRepository.findOne.mockResolvedValue(mockCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.name).toBe(mockCharacter.name);
        expect(result.vocation).toBe(mockCharacter.vocation);
        expect(result.attrs).toEqual(mockCharacter.attrs);
        expect(result.id).toBe(mockCharacter.id);
      });
    });

    describe('when character does not exist', () => {
      it('should throw NotFoundException when character not found', async () => {
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.INACTIVE,
        };
        characterRepository.findOne.mockResolvedValue(null);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          new NotFoundException(`Character with id ${characterId} not found`),
        );

        expect(characterRepository.update).not.toHaveBeenCalled();
      });

      it('should include character ID in error message', async () => {
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.INACTIVE,
        };
        characterRepository.findOne.mockResolvedValue(null);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          `Character with id ${characterId} not found`,
        );
      });
    });

    describe('when status data is invalid', () => {
      it('should throw BadRequestException for invalid status', async () => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        const updateDto = { status: 'invalid-status' as any };
        characterRepository.findOne.mockResolvedValue(mockCharacter);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          BadRequestException,
        );

        expect(characterRepository.update).not.toHaveBeenCalled();
      });
    });

    describe('status transitions', () => {
      it('should allow ACTIVE to INACTIVE transition', async () => {
        const activeCharacter = {
          ...mockCharacter,
          status: CharacterStatus.ACTIVE,
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.INACTIVE,
        };
        characterRepository.findOne.mockResolvedValue(activeCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.status).toBe(CharacterStatus.INACTIVE);
      });

      it('should allow ACTIVE to BANNED transition', async () => {
        const activeCharacter = {
          ...mockCharacter,
          status: CharacterStatus.ACTIVE,
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.BANNED,
        };
        characterRepository.findOne.mockResolvedValue(activeCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.status).toBe(CharacterStatus.BANNED);
      });

      it('should allow INACTIVE to ACTIVE transition', async () => {
        const inactiveCharacter = {
          ...mockCharacter,
          status: CharacterStatus.INACTIVE,
          isActive: () => false,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => true,
        } as Character;
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.ACTIVE,
        };
        characterRepository.findOne.mockResolvedValue(inactiveCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.status).toBe(CharacterStatus.ACTIVE);
      });

      it('should allow BANNED to ACTIVE transition', async () => {
        const bannedCharacter = {
          ...mockCharacter,
          status: CharacterStatus.BANNED,
          isActive: () => false,
          isDeleted: () => false,
          isBanned: () => true,
          isInactive: () => false,
        } as Character;
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.ACTIVE,
        };
        characterRepository.findOne.mockResolvedValue(bannedCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.status).toBe(CharacterStatus.ACTIVE);
      });

      it('should allow DELETED to ACTIVE transition', async () => {
        const deletedCharacter = {
          ...mockCharacter,
          status: CharacterStatus.DELETED,
          isActive: () => false,
          isDeleted: () => true,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.ACTIVE,
        };
        characterRepository.findOne.mockResolvedValue(deletedCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.status).toBe(CharacterStatus.ACTIVE);
      });
    });

    describe('different character types', () => {
      it('should update status for knight character', async () => {
        const knightCharacter = {
          ...mockCharacter,
          vocation: 'knight',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.INACTIVE,
        };
        characterRepository.findOne.mockResolvedValue(knightCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.status).toBe(CharacterStatus.INACTIVE);
        expect(result.vocation).toBe('knight');
      });

      it('should update status for paladin character', async () => {
        const paladinCharacter = {
          ...mockCharacter,
          vocation: 'paladin',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.BANNED,
        };
        characterRepository.findOne.mockResolvedValue(paladinCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.status).toBe(CharacterStatus.BANNED);
        expect(result.vocation).toBe('paladin');
      });

      it('should update status for mage character', async () => {
        const mageCharacter = {
          ...mockCharacter,
          vocation: 'mage',
          isActive: () => true,
          isDeleted: () => false,
          isBanned: () => false,
          isInactive: () => false,
        } as Character;
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.DELETED,
        };
        characterRepository.findOne.mockResolvedValue(mageCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.status).toBe(CharacterStatus.DELETED);
        expect(result.vocation).toBe('mage');
      });
    });

    describe('repository error handling', () => {
      it('should propagate findOne repository errors', async () => {
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.INACTIVE,
        };
        const repositoryError = new Error('Database connection failed');
        characterRepository.findOne.mockRejectedValue(repositoryError);

        await expect(usecase.execute(characterId, updateDto)).rejects.toThrow(
          repositoryError,
        );
      });

      it('should propagate update repository errors', async () => {
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.INACTIVE,
        };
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
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.INACTIVE,
        };
        characterRepository.findOne.mockResolvedValue(null);

        await expect(usecase.execute('', updateDto)).rejects.toThrow(
          NotFoundException,
        );
      });

      it('should handle null ID', async () => {
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.INACTIVE,
        };
        characterRepository.findOne.mockResolvedValue(null);

        await expect(usecase.execute(null as any, updateDto)).rejects.toThrow(
          NotFoundException,
        );
      });

      it('should handle undefined ID', async () => {
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.INACTIVE,
        };
        characterRepository.findOne.mockResolvedValue(null);

        await expect(
          usecase.execute(undefined as any, updateDto),
        ).rejects.toThrow(NotFoundException);
      });
    });

    describe('same status update', () => {
      it('should allow updating to the same status', async () => {
        const updateDto: UpdateCharacterStatusDto = {
          status: CharacterStatus.ACTIVE,
        };
        characterRepository.findOne.mockResolvedValue(mockCharacter);
        characterRepository.update.mockImplementation((id, character) =>
          Promise.resolve(character),
        );

        const result = await usecase.execute(characterId, updateDto);

        expect(result.status).toBe(CharacterStatus.ACTIVE);
        expect(characterRepository.update).toHaveBeenCalledWith(
          characterId,
          expect.any(Object),
        );
      });
    });

    describe('all valid status values', () => {
      const validStatuses = [
        CharacterStatus.ACTIVE,
        CharacterStatus.INACTIVE,
        CharacterStatus.BANNED,
        CharacterStatus.DELETED,
      ];

      validStatuses.forEach((status) => {
        it(`should accept ${status} as valid status`, async () => {
          const updateDto: UpdateCharacterStatusDto = { status };
          characterRepository.findOne.mockResolvedValue(mockCharacter);
          characterRepository.update.mockImplementation((id, character) =>
            Promise.resolve(character),
          );

          const result = await usecase.execute(characterId, updateDto);

          expect(result.status).toBe(status);
        });
      });
    });
  });
});
