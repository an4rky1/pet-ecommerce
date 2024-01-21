import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { ConfigService, buildGrpcServerOptions, CorrelationIdInterceptor } from '@org/core';
import { GRPC_URL } from './app/app.constants';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);
  const port = config.get('USER_PORT') ?? 3002;
  const restPath = config.get('GATEWAY_REST_PATH') ?? 'api';

  app.setGlobalPrefix(restPath);
  app.enableCors();
  app.useGlobalInterceptors(new CorrelationIdInterceptor());

  app.connectMicroservice(buildGrpcServerOptions({
    package: 'user',
    protoPath: 'libs/contracts/proto/user.proto',
    url: GRPC_URL,
  }));

  await app.startAllMicroservices();

  await app.listen(port);
  Logger.log(
    `🚀 User Service is running on: http://localhost:${port}/${restPath}`,
  );
  Logger.log(
    `📡 User gRPC server is running on: ${GRPC_URL}`,
  );
}

bootstrap();
