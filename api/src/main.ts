import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Required: global validation pipe with whitelist strips unknown properties.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Required: enable CORS for front-end consumption.
  app.enableCors();

  // Optional but recommended: global API prefix.
  app.setGlobalPrefix('api');

  const port = new ConfigService().get<number>('PORT') ?? 3000;
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`🚀 Library API listening on http://localhost:${port}/api`);
}
bootstrap();