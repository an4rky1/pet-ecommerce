import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { KafkaService } from '@org/core';
import { KAFKA_TOPICS } from '@org/contracts';
import { SendWelcomeEmailCommand } from '../../application/commands/send-welcome-email.command';
import { SendLoginAlertCommand } from '../../application/commands/send-login-alert.command';

@Injectable()
export class NotificationEventConsumer implements OnModuleInit {
  private readonly logger = new Logger('NotificationEventConsumer');
  private readonly maxRetries = 3;

  constructor(
    private readonly commandBus: CommandBus,
    private readonly kafka: KafkaService
  ) {}

  async onModuleInit(): Promise<void> {
    this.kafka.subscribe(KAFKA_TOPICS.AUTH_USER_REGISTERED, async (data: Record<string, unknown>) => {
      await this.withRetry(
        () =>
          this.commandBus.execute(
            new SendWelcomeEmailCommand(
              data.userId as string,
              data.email as string,
              data.name as string
            )
          ),
        'SendWelcomeEmailCommand'
      );
    });

    this.kafka.subscribe(KAFKA_TOPICS.AUTH_USER_LOGGED_IN, async (data: Record<string, unknown>) => {
      await this.withRetry(
        () =>
          this.commandBus.execute(
            new SendLoginAlertCommand(
              data.userId as string,
              data.email as string,
              data.ip as string | undefined,
              data.userAgent as string | undefined,
            ),
          ),
        'SendLoginAlertCommand',
      );
    });

    await this.kafka.startConsumer([
      KAFKA_TOPICS.AUTH_USER_REGISTERED,
      KAFKA_TOPICS.AUTH_USER_LOGGED_IN,
      KAFKA_TOPICS.AUTH_USER_DEACTIVATED,
    ]);
  }

  private async withRetry(
    fn: () => Promise<void>,
    commandName: string,
    retries = this.maxRetries,
  ): Promise<void> {
    for (let i = 0; i < retries; i++) {
      try {
        await fn();
        return;
      } catch (error) {
        this.logger.error(
          `${commandName} failed (attempt ${i + 1}/${retries}): ${
            error instanceof Error ? error.message : error
          }`,
        );
        if (i === retries - 1) {
          this.logger.error(
            `${commandName} failed after ${retries} retries, giving up`,
          );
        }
        await new Promise((resolve) =>
          setTimeout(resolve, 1000 * Math.pow(2, i)),
        );
      }
    }
  }
}
