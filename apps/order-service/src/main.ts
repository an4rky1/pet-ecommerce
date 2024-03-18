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
  const port = config.get('ORDER_PORT') ?? PORT.ORDER;
  const restPath = config.get('GATEWAY_REST_PATH') ?? ENV.REST_PATH;

  app.setGlobalPrefix(restPath);
  app.enableCors({ origin: APP.CORS_ORIGIN, credentials: true });
  app.useGlobalInterceptors(new CorrelationIdInterceptor());

  app.connectMicroservice(
    buildGrpcServerOptions({
      package: GRPC.ORDER_PACKAGE,
      protoPath: GRPC.ORDER_PROTO,
      url: `0.0.0.0:${PORT.GRPC_ORDER}`,
    }),
  );

  await app.startAllMicroservices();
  await app.listen(port);
  Logger.log(
    `🚀 Order v${VERSION.FULL} → http://localhost:${port}/${restPath} | gRPC :${PORT.GRPC_ORDER}`,
  );
}

bootstrap();