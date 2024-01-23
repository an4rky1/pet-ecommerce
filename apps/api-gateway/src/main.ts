import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { ConfigService, CorrelationIdInterceptor } from '@org/core';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);
  const port = config.get('GATEWAY_PORT') ?? 3000;
  const restPath = config.get('GATEWAY_REST_PATH') ?? 'api';

  app.setGlobalPrefix(restPath);
  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:4200',
    credentials: true,
  });
  app.useGlobalInterceptors(new CorrelationIdInterceptor());

  await app.listen(port);
  Logger.log(
    `🚀 API Gateway is running on: http://localhost:${port}/${restPath}`,
  );
}

bootstrap();
