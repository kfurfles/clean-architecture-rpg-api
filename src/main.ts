import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { ENV } from './config/env';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  app.use(cookieParser());
  app.use(helmet());
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
    }),
  );

  const config: Omit<OpenAPIObject, 'paths'> = new DocumentBuilder()
    .setTitle(process.env.APP_NAME || 'character-api')
    .setDescription(process.env.APP_NAME || 'character-api description')
    .setVersion(process.env.VERSION || 'N/A')
    .addBearerAuth()
    .build();

  const document: OpenAPIObject = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  await app.listen(ENV.PORT ?? 3000);

  const url = await app.getUrl();
  const swaggerLink = `Swagger link: ${url}/docs`;
  const border = '='.repeat(swaggerLink.length);
  console.log(`\x1b[33m${border}\x1b[0m`);
  console.log(`\x1b[31mSwagger link:\x1b[0m \x1b[33m${url}/docs\x1b[0m`);
  console.log(`\x1b[33m${border}\x1b[0m`);
}

bootstrap().catch((error) => {
  console.error('Error starting application:', error);
  process.exit(1);
});
