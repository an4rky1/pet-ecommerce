import { Module } from '@nestjs/common';
import {
  ConfigModule,
  GrpcModule,
  DatabaseModule,
  RedisModule,
  KafkaModule,
  HealthModule,
  GraphQLSubgraphModule,
} from '@org/core';
import { UserModule } from '@org/user';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { userEnvSchema } from '../env.schema';
import {
  DB_TYPE,
  USER_DB_URL,
  GRPC_URL,
  GRPC_PROTO_PATH,
  REDIS_URL,
  REDIS_TTL,
  REDIS_KEY_PREFIX,
  KAFKA_BROKERS,
  KAFKA_CLIENT_ID,
  KAFKA_GROUP_ID,
  HEALTH_MEMORY_THRESHOLD_MB,
} from './app.constants';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '../../.env',
      schema: userEnvSchema,
    }),
    GraphQLSubgraphModule.forRoot(),
    DatabaseModule.forRoot({
      type: DB_TYPE,
      url: USER_DB_URL,
      synchronize: process.env.NODE_ENV === 'development',
      logging: process.env.NODE_ENV === 'development',
    }),
    GrpcModule.forServer({
      package: 'user',
      protoPath: GRPC_PROTO_PATH,
      url: GRPC_URL,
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
    HealthModule.forRoot({
      enableDisk: true,
      enableMemory: true,
      memoryThresholdMB: HEALTH_MEMORY_THRESHOLD_MB,
    }),
    UserModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
