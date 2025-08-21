import { Injectable, NotFoundException } from '@nestjs/common';
import { CharacterRepository } from '../repository/character.repository';
import { LoggerService } from '../../../shared/logger';
import { LogContext } from '../../../shared/decorators';

@Injectable()
export class FindCharacterUsecase {
  constructor(
    private readonly characterRepository: CharacterRepository,
    private readonly logger: LoggerService,
  ) {}

  @LogContext({
    operation: 'character_retrieval',
  })
  async execute(id: string) {
    this.logger.info('Attempting to find character', { characterId: id });

    const character = await this.characterRepository.findOne({ where: { id } });

    if (!character) {
      this.logger.warn('Character not found', { characterId: id });
      throw new NotFoundException('Character not found');
    }

    this.logger.info('Character found successfully', {
      characterId: id,
      characterName: character.name,
    });

    return character;
  }
}
