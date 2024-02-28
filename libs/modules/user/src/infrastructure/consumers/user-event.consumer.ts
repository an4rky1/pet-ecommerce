import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { KafkaService } from '@org/core';
import { KAFKA_TOPICS } from '@org/contracts';
import { CreateUserCommand } from '../../application/commands/create-user.command';
import { DeactivateUserCommand } from '../../application/commands/deactivate-user.command';

@Injectable()
export class UserEventConsumer implements OnModuleInit {
  private readonly logger = new Logger('UserEventConsumer');
  private readonly maxRetries = 3;

  constructor(
    private readonly commandBus: CommandBus,
    private readonly kafka: KafkaService,
  ) {}

  async onModuleInit(): Promise<void> {
    this.logger.log('Subscribing to Kafka topics...');

    this.kafka.subscribe(KAFKA_TOPICS.AUTH_USER_REGISTERED, async (data: Record<string, unknown>) => {
      this.logger.log(`Received AUTH_USER_REGISTERED: ${JSON.stringify(data)}`);
      await this.withRetry(
        () =>
          this.commandBus.execute(
            new CreateUserCommand(data.userId as string, data.email as string),
          ),
        'CreateUserCommand',
      );
    });

    this.kafka.subscribe(KAFKA_TOPICS.AUTH_USER_DEACTIVATED, async (data: Record<string, unknown>) => {
      this.logger.log(`Received AUTH_USER_DEACTIVATED: ${JSON.stringify(data)}`);
      await this.withRetry(
        () =>
          this.commandBus.execute(
            new DeactivateUserCommand(data.userId as string),
          ),
        'DeactivateUserCommand',
      );
    });

    this.logger.log('Starting Kafka consumer...');
    await this.kafka.startConsumer([
      KAFKA_TOPICS.AUTH_USER_REGISTERED,
      KAFKA_TOPICS.AUTH_USER_DEACTIVATED,
    ]);
    this.logger.log('Kafka consumer started');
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
