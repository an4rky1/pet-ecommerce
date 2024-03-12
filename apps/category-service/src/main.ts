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
  const port = config.get('CATEGORY_PORT') ?? PORT.CATEGORY;
  const restPath = config.get('GATEWAY_REST_PATH') ?? ENV.REST_PATH;

  app.setGlobalPrefix(restPath);
  app.enableCors({ origin: APP.CORS_ORIGIN, credentials: true });
  app.useGlobalInterceptors(new CorrelationIdInterceptor());

  app.connectMicroservice(
    buildGrpcServerOptions({
      package: GRPC.CATEGORY_PACKAGE,
      protoPath: GRPC.CATEGORY_PROTO,
      url: `0.0.0.0:${PORT.GRPC_CATEGORY}`,
    }),
  );

  await app.startAllMicroservices();
  await app.listen(port);
  Logger.log(
    `🚀 Category v${VERSION.FULL} → http://localhost:${port}/${restPath} | gRPC :${PORT.GRPC_CATEGORY}`,
  );
}

bootstrap();
EOF