import { Module } from '@nestjs/common';
import {
  ConfigModule,
  ConfigService,
  DatabaseModule,
  RedisModule,
  KafkaModule,
  HealthModule,
} from '@org/core';
import { NotificationModule, NotificationEntity } from '@org/notification';
import { notificationEnvSchema } from '../env.schema';
import { ENV } from '@org/shared';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '../../.env',
      schema: notificationEnvSchema,
    }),
    DatabaseModule.forRootAsync({
      useFactory: (config: ConfigService) => {
        const dbUrl = config.get<string>('NOTIFICATION_DB_URL');
        if (!dbUrl) return undefined;
        return {
          type: 'postgres',
          url: dbUrl,
          entities: [NotificationEntity],
          synchronize: process.env.NODE_ENV === 'development',
          logging: false,
        };
      },
      inject: [ConfigService],
      imports: [ConfigModule],
    }),
    RedisModule.forRoot({
      url: ENV.REDIS_URL,
      ttl: ENV.REDIS_TTL,
      keyPrefix: 'notification:',
    }),
    KafkaModule.forRoot({
      brokers: ENV.KAFKA_BROKERS,
      clientId: 'notification-service',
      groupId: ENV.KAFKA_GROUP_ID,
    }),
    HealthModule.forRoot({
      enableDisk: true,
      enableMemory: true,
      enableRedis: true,
      enableKafka: true,
      memoryThresholdMB: 150,
    }),
    NotificationModule.forRoot({
      enableEvents: true,
      emailProvider: ENV.SENDGRID_API_KEY ? 'sendgrid' : 'mock',
      smsProvider: ENV.TWILIO_ACCOUNT_SID ? 'twilio' : 'mock',
      sendgridOptions: {
        apiKey: ENV.SENDGRID_API_KEY,
        fromEmail: ENV.SENDGRID_FROM_EMAIL,
        fromName: ENV.SENDGRID_FROM_NAME,
      },
      twilioOptions: {
        accountSid: ENV.TWILIO_ACCOUNT_SID,
        authToken: ENV.TWILIO_AUTH_TOKEN,
        fromNumber: ENV.TWILIO_FROM_NUMBER,
      },
    }),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
