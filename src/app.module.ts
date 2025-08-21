import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { CharactersModule } from './modules/characters/characters.module';
import { LoggerModule } from './shared/logger';
import { RequestContextModule } from './shared/context';
import { CorrelationIdMiddleware } from './shared/middleware';
import { CustomThrottlerModule } from './shared/throttler';
import { HealthModule } from './modules/health/health.module';
import { MetricsModule, MetricsInterceptor } from './shared/metrics';

@Module({
  imports: [
    RequestContextModule,
    LoggerModule,
    CustomThrottlerModule,
    MetricsModule.forRoot({
      excludePaths: ['/health', '/metrics', '/docs', '/favicon.ico'],
      useRegexMatching: false,
    }),
    CharactersModule,
    HealthModule,
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: MetricsInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CorrelationIdMiddleware).forRoutes('*');
  }
}
