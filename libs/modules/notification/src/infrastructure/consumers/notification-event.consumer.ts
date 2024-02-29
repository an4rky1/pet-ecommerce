import { Injectable, Logger } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { KafkaConsumer } from '@org/core';
import { KAFKA_TOPICS } from '@org/contracts';
import { SendWelcomeEmailCommand } from '../../application/commands/send-welcome-email.command';
import { SendLoginAlertCommand } from '../../application/commands/send-login-alert.command';

@Injectable()
@KafkaConsumer({
  serviceName: 'notification-service',
  topics: [
    { topic: KAFKA_TOPICS.AUTH_USER_REGISTERED },
    { topic: KAFKA_TOPICS.AUTH_USER_LOGGED_IN },
    { topic: KAFKA_TOPICS.AUTH_USER_DEACTIVATED },
  ],
})
export class NotificationEventConsumer {
  private readonly logger = new Logger(NotificationEventConsumer.name);

  constructor(private readonly commandBus: CommandBus) {}

  async auth_user_registered(data: Record<string, unknown>): Promise<void> {
    this.logger.log(`Received user registered: ${data.userId}`);
    await this.commandBus.execute(
      new SendWelcomeEmailCommand(
        data.userId as string,
        data.email as string,
        data.name as string,
      ),
    );
  }

  async auth_user_logged_in(data: Record<string, unknown>): Promise<void> {
    this.logger.log(`Received user logged in: ${data.userId}`);
    await this.commandBus.execute(
      new SendLoginAlertCommand(
        data.userId as string,
        data.email as string,
        data.ip as string | undefined,
        data.userAgent as string | undefined,
      ),
    );
  }

  async auth_user_deactivated(_data: Record<string, unknown>): Promise<void> {
    this.logger.log(`Received user deactivated event`);
    // Handle deactivation notifications if needed
  }
}
