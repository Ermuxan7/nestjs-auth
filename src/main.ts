import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // DTO da yo'q maydonlarni tashlab yuboradi
      forbidNonWhitelisted: true, // ortiqcha maydon kelsa xato beradi
      transform: true, // body ni DTO sinfiga aylantiradi
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
