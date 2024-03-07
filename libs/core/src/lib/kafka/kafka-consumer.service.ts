import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
  Inject,
  Optional,
} from '@nestjs/common';
import type { EachMessagePayload } from 'kafkajs';
import { Kafka, Consumer } from 'kafkajs';
import {
  KAFKA_MODULE_OPTIONS,
  type KafkaModuleOptions,
} from './kafka.interface';
import { KafkaProducerService } from './kafka-producer.service';

export type MessageHandler = (
  data: Record<string, unknown>,
  headers: Record<string, string | Buffer | undefined>,
) => Promise<void>;

interface TopicSubscription {
  topic: string;
  handler: MessageHandler;
}

@Injectable()
export class KafkaConsumerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaConsumerService.name);
  private readonly kafka: Kafka;
  private consumer: Consumer;
  private subscriptions: TopicSubscription[] = [];
  private started = false;

  constructor(
    @Inject(KAFKA_MODULE_OPTIONS)
    private readonly options: KafkaModuleOptions,
    @Optional()
    private readonly producer?: KafkaProducerService,
  ) {
    this.kafka = new Kafka({
      clientId: options.clientId,
      brokers: [...options.brokers],
    });

    this.consumer = this.kafka.consumer({
      groupId: options.consumer?.groupId ?? 'default-group',
      sessionTimeout: options.consumer?.sessionTimeout,
      heartbeatInterval: options.consumer?.heartbeatInterval,
      retry: {
        maxRetryTime: options.consumer?.retryBackoffMs ?? 3000,
        initialRetryTime: 1000,
        retries: options.consumer?.maxRetries ?? 5,
      },
    });
  }

  async onModuleInit(): Promise<void> {
    await this.consumer.connect();
    this.logger.log('Kafka consumer connected');
  }

  async onModuleDestroy(): Promise<void> {
    if (this.started) {
      await this.consumer.disconnect();
    }
  }

  subscribe(topic: string, handler: MessageHandler): void {
    this.subscriptions.push({ topic, handler });
  }

  async start(): Promise<void> {
    if (this.started || this.subscriptions.length === 0) {
      return;
    }

    const topics = this.subscriptions.map((s) => s.topic);
    this.logger.log(`Subscribing to topics: ${topics.join(', ')}`);

    for (const { topic } of this.subscriptions) {
      try {
        await this.consumer.subscribe({
          topic,
          fromBeginning: this.options.consumer?.fromBeginning ?? false,
        });
      } catch {
        this.logger.warn(`Topic already subscribed: ${topic}`);
      }
    }

    this.started = true;

    await this.consumer.run({
      eachMessage: async (payload) => this.handleMessage(payload),
    });

    this.logger.log('Kafka consumer running');
  }

  private async handleMessage(payload: EachMessagePayload): Promise<void> {
    const { topic, message } = payload;
    const subscription = this.subscriptions.find((s) => s.topic === topic);

    if (!subscription || !message.value) {
      return;
    }

    const headers = this.parseHeaders(message.headers ?? {});
    const rawValue = message.value.toString();

    try {
      const parsed = this.parseMessage(rawValue);
      await subscription.handler(parsed as Record<string, unknown>, headers);
    } catch (error) {
      this.logger.error(
        `Error processing message from ${topic}: ${error instanceof Error ? error.message : error}`,
      );

      await this.handleProcessingError(topic, rawValue, headers, error);
    }
  }

  private parseHeaders(
    rawHeaders: Record<
      string,
      Buffer | string | (string | Buffer)[] | undefined
    >,
  ): Record<string, string | Buffer | undefined> {
    const result: Record<string, string | Buffer | undefined> = {};
    for (const [key, value] of Object.entries(rawHeaders)) {
      if (Array.isArray(value)) {
        result[key] = value
          .map((v) => (v instanceof Buffer ? v.toString() : v))
          .join(',');
      } else {
        result[key] = value instanceof Buffer ? value.toString() : value;
      }
    }
    return result;
  }

  private parseMessage(rawValue: string): Record<string, unknown> {
    try {
      return JSON.parse(rawValue) as Record<string, unknown>;
    } catch {
      return { raw: rawValue };
    }
  }

  private async handleProcessingError(
    topic: string,
    rawValue: string,
    _headers: Record<string, string | Buffer | undefined>,
    error: unknown,
  ): Promise<void> {
    const dlqEnabled = this.options.dlq?.enabled ?? true;
    const maxRetries = this.options.dlq?.maxRetries ?? 3;

    if (!dlqEnabled || !this.producer) {
      this.logger.error(
        `Message from ${topic} failed (no DLQ): ${error instanceof Error ? error.message : error}`,
      );
      return;
    }

    // Send to DLQ topic
    const dlqTopic = `${topic}.dlq`;
    await this.producer.send(dlqTopic, {
      value: JSON.stringify({
        originalTopic: topic,
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString(),
        retries: maxRetries,
        payload: this.parseMessage(rawValue),
      }),
    });

    this.logger.log(`Message sent to DLQ: ${dlqTopic}`);
  }
}
