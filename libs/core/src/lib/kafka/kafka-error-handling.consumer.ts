import { Injectable, Logger } from '@nestjs/common';
import { KafkaConsumerService } from './kafka-consumer.service';

@Injectable()
export class KafkaErrorHandlingConsumer {
  private readonly logger = new Logger('KafkaErrorHandlingConsumer');
  private readonly maxRetries = 3;
  private readonly retryDelays = [1000, 3000, 5000];

  constructor(private readonly consumer: KafkaConsumerService) {}

  subscribeWithRetry(
    topic: string,
    handler: (data: Record<string, unknown>) => Promise<void>,
  ): void {
    this.consumer.subscribe(topic, async (data) => {
      for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
        try {
          await handler(data);
          return;
        } catch (error) {
          this.logger.error(
            `Failed to process ${topic} (attempt ${attempt + 1}/${this.maxRetries + 1}): ${error instanceof Error ? error.message : error}`,
          );

          if (attempt < this.maxRetries) {
            await this.delay(this.retryDelays[attempt] ?? 10000);
          }
        }
      }

      this.logger.error(
        `Failed to process ${topic} after ${this.maxRetries + 1} attempts, event dropped: ${JSON.stringify({ topic })}`,
      );
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async start(_topics: string[]): Promise<void> {
    await this.consumer.start();
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
