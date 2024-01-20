import { Module } from '@nestjs/common';
import {
  ConfigModule,
  HttpModule,
  HealthModule,
  GrpcModule,
  RedisModule,
  KafkaModule,
  GraphQLGatewayModule,
} from '@org/core';
import { GatewayModule } from '@org/gateway';
import { gatewayEnvSchema } from '../env.schema';
import {
  GRPC_AUTH_URL,
  GRPC_USER_URL,
  GRPC_PROTO_PATH,
  REDIS_URL,
  REDIS_TTL,
  REDIS_KEY_PREFIX,
  KAFKA_BROKERS,
  KAFKA_CLIENT_ID,
  KAFKA_GROUP_ID,
  HTTP_TIMEOUT_MS,
  HTTP_RETRIES,
  HEALTH_MEMORY_THRESHOLD_MB,
  AUTH_SERVICE_NAME,
  USER_SERVICE_NAME,
  APOLLO_SUBGRAPH_URL_AUTH,
  APOLLO_SUBGRAPH_URL_USER,
  APOLLO_GRAPH_NAME,
} from './app.constants';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '../../.env',
      schema: gatewayEnvSchema,
    }),
    GraphQLGatewayModule.forRoot({
      subgraphs: [
        {
          name: 'auth',
          url: APOLLO_SUBGRAPH_URL_AUTH,
        },
        {
          name: 'user',
          url: APOLLO_SUBGRAPH_URL_USER,
        },
      ],
      server: {
        introspection: true,
      },
    }),
    HttpModule.forRoot({
      timeout: HTTP_TIMEOUT_MS,
      retries: HTTP_RETRIES,
    }),
    HealthModule.forRoot({
      enableDisk: true,
      enableMemory: true,
      memoryThresholdMB: HEALTH_MEMORY_THRESHOLD_MB,
    }),
    GrpcModule.forClient({
      name: AUTH_SERVICE_NAME,
      package: 'auth',
      protoPath: `${GRPC_PROTO_PATH}/auth.proto`,
      url: GRPC_AUTH_URL,
    }),
    GrpcModule.forClient({
      name: USER_SERVICE_NAME,
      package: 'user',
      protoPath: `${GRPC_PROTO_PATH}/user.proto`,
      url: GRPC_USER_URL,
    }),
    RedisModule.forRoot({
      url: REDIS_URL,
      ttl: REDIS_TTL,
      keyPrefix: REDIS_KEY_PREFIX,
    }),
    KafkaModule.forRoot({
      brokers: KAFKA_BROKERS,
      clientId: KAFKA_CLIENT_ID,
      groupId: KAFKA_GROUP_ID,
    }),
    GatewayModule,
  ],
})
export class AppModule {}
