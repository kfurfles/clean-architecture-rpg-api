import { Injectable } from '@nestjs/common';
import { CharacterRepository } from '../repository/character.repository';
import { PaginationDto } from '../dto/pagination.dto';
import {
  PaginatedResponse,
  PaginationParams,
} from '../../../shared/types/paginated-response.type';
import { Character } from '../domain/entities/character.entity';
import { LoggerService } from '../../../shared/logger';
import { LogContext } from '../../../shared/decorators';

@Injectable()
export class FindAllCharactersUsecase {
  constructor(
    private readonly characterRepository: CharacterRepository,
    private readonly logger: LoggerService,
  ) {}

  @LogContext({
    operation: 'characters_listing',
  })
  async execute(
    paginationDto: PaginationDto = {},
  ): Promise<PaginatedResponse<Character>> {
    const { page = 1, limit = 10 } = paginationDto;

    this.logger.info('Attempting to find all characters', {
      page,
      limit,
      requestedParams: paginationDto,
    });

    const params: PaginationParams = {
      page,
      limit,
      skip: (page - 1) * limit,
    };

    const result = await this.characterRepository.findAllPaginated(params);

    this.logger.info('Characters retrieved successfully', {
      page,
      limit,
      totalFound: result.data.length,
      totalRecords: result.meta.total,
      totalPages: result.meta.totalPages,
    });

    return result;
  }
}
