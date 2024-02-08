import { Injectable, OnModuleInit } from '@nestjs/common';
import { CommandBus } from '@org/core';
import { KafkaService } from '@org/core';
import { KAFKA_TOPICS } from '@org/contracts';
import { SendWelcomeEmailCommand } from '../../application/commands/send-welcome-email.command';
import { SendLoginAlertCommand } from '../../application/commands/send-login-alert.command';

@Injectable()
export class NotificationEventConsumer implements OnModuleInit {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly kafka: KafkaService,
  ) {}

  async onModuleInit(): Promise<void> {
    this.kafka.subscribe(KAFKA_TOPICS.AUTH_USER_REGISTERED, async (data) => {
      await this.commandBus.execute(
        new SendWelcomeEmailCommand(
          data.userId as string,
          data.email as string,
          data.name as string,
        ),
      );
    });

    this.kafka.subscribe(KAFKA_TOPICS.AUTH_USER_LOGGED_IN, async (data) => {
      await this.commandBus.execute(
        new SendLoginAlertCommand(
          data.userId as string,
          data.email as string,
          data.ip as string | undefined,
          data.userAgent as string | undefined,
        ),
      );
    });

    await this.kafka.startConsumer([
      KAFKA_TOPICS.AUTH_USER_REGISTERED,
      KAFKA_TOPICS.AUTH_USER_LOGGED_IN,
    ]);
  }
}
