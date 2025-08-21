import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ConfigModule } from '@nestjs/config';
import { CharactersController } from './characters.controller';
import { CharactersRepositoryModule } from './repository/characters.repository.module';
import { CreateCharacterUsecase } from './usecases/create.usecase';
import { UpdateAttributesCharacterUsecase } from './usecases/update-attributes.usecase';
import { UpdateStatusCharacterUsecase } from './usecases/update-status.usecase';
import { UpdateNameCharacterUsecase } from './usecases/update-name.usecase';
import { FindCharacterUsecase } from './usecases/find.usecase';
import { FindAllCharactersUsecase } from './usecases/findall.usecase';
import { DeleteCharacterUsecase } from './usecases/delete.usecase';
import { CharacterAttributesUpdatedHandler } from './events/character-attributes-updated.handler';
import { CharacterCreatedHandler } from './events/character-created.handler';
import { CharacterDeletedHandler } from './events/character-deleted.handler';
import { CharacterNameUpdatedHandler } from './events/character-name-updated.handler';
import { CharacterStatusUpdatedHandler } from './events/character-status-updated.handler';

@Module({
  imports: [
    ConfigModule,
    EventEmitterModule.forRoot(),
    CharactersRepositoryModule,
  ],
  controllers: [CharactersController],
  providers: [
    CreateCharacterUsecase,
    UpdateNameCharacterUsecase,
    UpdateStatusCharacterUsecase,
    UpdateAttributesCharacterUsecase,
    FindCharacterUsecase,
    FindAllCharactersUsecase,
    DeleteCharacterUsecase,
    CharacterAttributesUpdatedHandler,
    CharacterCreatedHandler,
    CharacterDeletedHandler,
    CharacterNameUpdatedHandler,
    CharacterStatusUpdatedHandler,
  ],
})
export class CharactersModule {}
