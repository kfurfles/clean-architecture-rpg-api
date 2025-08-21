import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';
import { CharactersRepositoryModule } from '../characters/repository/characters.repository.module';

@Module({
  imports: [CharactersRepositoryModule],
  controllers: [HealthController],
  providers: [HealthService],
})
export class HealthModule {}
