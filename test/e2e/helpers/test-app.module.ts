import { Module } from '@nestjs/common';
import { TestCharactersModule } from './test-characters.module';

@Module({
  imports: [TestCharactersModule],
})
export class TestAppModule {}
