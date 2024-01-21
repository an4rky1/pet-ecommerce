import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import {
  ConfigService,
  buildGrpcServerOptions,
  CorrelationIdInterceptor,
} from '@org/core';
import { GRPC_URL } from './app/app.constants';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);
  const port = config.get('AUTH_PORT') ?? 3001;
  const restPath = config.get('GATEWAY_REST_PATH') ?? 'api';

  app.setGlobalPrefix(restPath);
  app.enableCors();
  app.useGlobalInterceptors(new CorrelationIdInterceptor());

  app.connectMicroservice(
    buildGrpcServerOptions({
      package: 'auth',
      protoPath: 'libs/contracts/proto/auth.proto',
      url: GRPC_URL,
    })
  );

  await app.startAllMicroservices();

  await app.listen(port);
  Logger.log(
    `🚀 Auth Service is running on: http://localhost:${port}/${restPath}`
  );
  Logger.log(`📡 Auth gRPC server is running on: ${GRPC_URL}`);
}

bootstrap();
