import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { KafkaProducerService } from './kafka-producer.service';
import { buildMessageHeaders } from './kafka-tracing.util';

export interface OutboxEvent {
  id: string;
  eventType: string;
  topic: string;
  payload: Record<string, unknown>;
  correlationId?: string;
  status: 'pending' | 'published' | 'failed';
  retries: number;
  maxRetries: number;
  createdAt: Date;
  publishedAt?: Date;
  lastError?: string;
}

export const IOutboxRepository = Symbol('IOutboxRepository');

export interface IOutboxRepository {
  findPending(limit?: number): Promise<OutboxEvent[]>;
  markPublished(id: string): Promise<void>;
  markFailed(id: string, error: string): Promise<void>;
  save(event: Omit<OutboxEvent, 'id' | 'createdAt'>): Promise<void>;
}

@Injectable()
export class OutboxProcessor {
  private readonly logger = new Logger(OutboxProcessor.name);
  private readonly batchSize = 50;

  constructor(
    private readonly repository: IOutboxRepository,
    private readonly producer: KafkaProducerService,
  ) {}

  @Cron(CronExpression.EVERY_10_SECONDS)
  async processPendingEvents(): Promise<void> {
    const pending = await this.repository.findPending(this.batchSize);

    if (pending.length === 0) {
      return;
    }

    this.logger.log(`Processing ${pending.length} outbox events`);

    for (const event of pending) {
      await this.processEvent(event);
    }
  }

  private async processEvent(event: OutboxEvent): Promise<void> {
    try {
      const headers = buildMessageHeaders(
        event.eventType,
        event.correlationId,
        undefined,
        'outbox-processor',
      );

      await this.producer.emit(event.topic, event.payload, headers);
      await this.repository.markPublished(event.id);

      this.logger.debug(
        `Published outbox event: ${event.id} (${event.eventType})`,
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      event.retries += 1;

      await this.repository.markFailed(event.id, errorMessage);

      this.logger.error(
        `Failed to publish outbox event ${event.id} (attempt ${event.retries}/${event.maxRetries}): ${errorMessage}`,
      );
    }
  }
}
