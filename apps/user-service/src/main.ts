import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { ConfigService } from '@org/core';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);
  const port = config.get('USER_PORT') ?? 3002;
  const restPath = config.get('GATEWAY_REST_PATH') ?? 'api';

  app.setGlobalPrefix(restPath);
  app.enableCors();

  await app.listen(port);
  Logger.log(
    `🚀 User Service is running on: http://localhost:${port}/${restPath}`,
  );
}

bootstrap();
