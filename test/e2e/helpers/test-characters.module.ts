import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ConfigModule } from '@nestjs/config';
import { CharactersController } from 'src/modules/characters/characters.controller';
import { TestCharactersRepositoryModule } from './test-repository.module';
import { CreateCharacterUsecase } from 'src/modules/characters/usecases/create.usecase';
import { UpdateAttributesCharacterUsecase } from 'src/modules/characters/usecases/update-attributes.usecase';
import { UpdateStatusCharacterUsecase } from 'src/modules/characters/usecases/update-status.usecase';
import { UpdateNameCharacterUsecase } from 'src/modules/characters/usecases/update-name.usecase';
import { FindCharacterUsecase } from 'src/modules/characters/usecases/find.usecase';
import { DeleteCharacterUsecase } from 'src/modules/characters/usecases/delete.usecase';
import { FindAllCharactersUsecase } from 'src/modules/characters/usecases/findall.usecase';
import { LoggerService } from 'src/shared/logger';
import { MockLoggerService } from './logger.service';

@Module({
  imports: [
    ConfigModule,
    EventEmitterModule.forRoot(),
    TestCharactersRepositoryModule,
  ],
  controllers: [CharactersController],
  providers: [
    CreateCharacterUsecase,
    UpdateAttributesCharacterUsecase,
    UpdateStatusCharacterUsecase,
    UpdateNameCharacterUsecase,
    FindCharacterUsecase,
    DeleteCharacterUsecase,
    FindAllCharactersUsecase,
    {
      provide: LoggerService,
      useClass: MockLoggerService,
    },
  ],
})
export class TestCharactersModule {}
