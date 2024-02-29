import { Injectable, Logger } from '@nestjs/common';
import { KafkaProducerService } from './kafka-producer.service';

export interface DLQEntry {
  originalTopic: string;
  error: string;
  timestamp: string;
  retries: number;
  payload: Record<string, unknown>;
  correlationId?: string;
  service: string;
}

@Injectable()
export class DLQProducer {
  private readonly logger = new Logger(DLQProducer.name);

  constructor(private readonly producer: KafkaProducerService) {}

  async send(entry: DLQEntry): Promise<void> {
    const dlqTopic = `${entry.originalTopic}.dlq`;

    await this.producer.send(dlqTopic, {
      value: JSON.stringify(entry),
      headers: entry.correlationId
        ? { correlationId: entry.correlationId }
        : undefined,
    });

    this.logger.log(
      `Sent to DLQ: ${dlqTopic} | error: ${entry.error} | correlationId: ${entry.correlationId ?? 'n/a'}`,
    );
  }
}
