import { Injectable, Logger, Inject } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { KafkaConsumer, KafkaConsumerService } from '@org/core';
import { KAFKA_TOPICS } from '@org/contracts';
import { CreateUserCommand } from '../../application/commands/create-user.command';
import { DeactivateUserCommand } from '../../application/commands/deactivate-user.command';

@Injectable()
@KafkaConsumer({
  serviceName: 'user-service',
  topics: [
    { topic: KAFKA_TOPICS.AUTH_USER_REGISTERED },
    { topic: KAFKA_TOPICS.AUTH_USER_DEACTIVATED },
  ],
})
export class UserEventConsumer {
  private readonly logger = new Logger(UserEventConsumer.name);

  constructor(
    private readonly commandBus: CommandBus,
    @Inject(KafkaConsumerService) readonly kafkaConsumer: KafkaConsumerService,
  ) {}

  async auth_user_registered(data: Record<string, unknown>): Promise<void> {
    this.logger.log(`Received user registered: ${data.userId}`);
    await this.commandBus.execute(
      new CreateUserCommand(data.userId as string, data.email as string),
    );
  }

  async auth_user_deactivated(data: Record<string, unknown>): Promise<void> {
    this.logger.log(`Received user deactivated: ${data.userId}`);
    await this.commandBus.execute(
      new DeactivateUserCommand(data.userId as string),
    );
  }
}
