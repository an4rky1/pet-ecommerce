import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import {
  ConfigService,
  buildGrpcServerOptions,
  CorrelationIdInterceptor,
} from '@org/core';
import { PORT, ENV, GRPC, APP, VERSION } from '@org/shared';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const port = config.get('USER_PORT') ?? PORT.USER;
  const restPath = config.get('GATEWAY_REST_PATH') ?? ENV.REST_PATH;

  app.setGlobalPrefix(restPath);
  app.enableCors({ origin: APP.CORS_ORIGIN, credentials: true });
  app.useGlobalInterceptors(new CorrelationIdInterceptor());

  app.connectMicroservice(
    buildGrpcServerOptions({
      package: GRPC.USER_PACKAGE,
      protoPath: GRPC.USER_PROTO,
      url: `0.0.0.0:${PORT.GRPC_USER}`,
    }),
  );

  await app.startAllMicroservices();
  await app.listen(port);
  Logger.log(
    `🚀 User v${VERSION.FULL} → http://localhost:${port}/${restPath} | gRPC :${PORT.GRPC_USER}`,
  );
}

bootstrap();
