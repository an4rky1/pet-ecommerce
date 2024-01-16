import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { ConfigService, buildGrpcServerOptions } from '@org/core';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);
  const port = config.get('USER_PORT') ?? 3002;
  const restPath = config.get('GATEWAY_REST_PATH') ?? 'api';

  app.setGlobalPrefix(restPath);
  app.enableCors();

  const grpcPackage = 'user';
  const grpcProtoPath = 'libs/contracts/proto/user.proto';
  const grpcUrl = config.get('GRPC_URL') ?? 'localhost:50052';

  app.connectMicroservice(buildGrpcServerOptions({
    package: grpcPackage,
    protoPath: grpcProtoPath,
    url: grpcUrl,
  }));

  await app.startAllMicroservices();

  await app.listen(port);
  Logger.log(
    `🚀 User Service is running on: http://localhost:${port}/${restPath}`,
  );
  Logger.log(
    `📡 User gRPC server is running on: ${grpcUrl}`,
  );
}

bootstrap();
