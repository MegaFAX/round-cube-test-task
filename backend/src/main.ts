import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as cookieParser from 'cookie-parser';
import { Logger } from 'nestjs-pino';

import { AppModule } from './app/app.module';

(async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bufferLogs: true });

  app.useLogger(app.get(Logger));

  const configService = app.get(ConfigService);
  const nodeEnv = configService.get<string>('NODE_ENV', 'development');
  const cookieSecret = configService.get<string>('COOKIE_SECRET', 'supersecretcookiesecret');
  const corsOrigin = configService.get<string | boolean>('CORS_ORIGIN', true);
  const port = configService.get<string | number>('PORT', 3000);

  app.useGlobalPipes(new ValidationPipe({ transform: true }));

  app.use(cookieParser(cookieSecret));

  if (nodeEnv !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('API')
      .setDescription('API')
      .setVersion('1.0')
      .addBearerAuth()
      .addCookieAuth('refreshToken')
      .setExternalDoc('Postman import API', '/api/docs-json')
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  }

  app.enableCors({
    origin: corsOrigin,
    credentials: true,
  });

  app.enableShutdownHooks();

  await app.startAllMicroservices();

  await app.listen(port);
  app.get(Logger).log(`Приложение запущено на порту ${port}`);
})();
