import { Injectable, Logger } from '@nestjs/common';
import { KafkaService } from '@org/core';

@Injectable()
export class KafkaErrorHandlingConsumer {
  private readonly logger = new Logger('KafkaErrorHandlingConsumer');
  private readonly maxRetries = 3;
  private readonly retryDelays = [1000, 3000, 5000];

  constructor(private readonly kafka: KafkaService) {}

  subscribeWithRetry(
    topic: string,
    handler: (data: Record<string, unknown>) => Promise<void>,
  ): void {
    this.kafka.subscribe(topic, async (data) => {
      let lastError: unknown;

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
        `Failed to process ${topic} after ${this.maxRetries + 1} attempts, event: ${JSON.stringify(data)}`,
      );
    });
  }

  async start(topics: string[]): Promise<void> {
    await this.kafka.startConsumer(topics);
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
