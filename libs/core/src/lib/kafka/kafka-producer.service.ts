import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
  Logger,
  Inject,
} from '@nestjs/common';
import { Kafka, Producer, Admin } from 'kafkajs';
import {
  KAFKA_MODULE_OPTIONS,
  type KafkaModuleOptions,
} from './kafka.interface';

export interface KafkaMessageHeaders {
  [key: string]: string | Buffer | undefined;
}

export interface KafkaSendMessage {
  key?: string;
  value: string;
  headers?: Record<string, string | Buffer | undefined>;
}

@Injectable()
export class KafkaProducerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaProducerService.name);
  private readonly kafka: Kafka;
  private producer: Producer;
  private admin: Admin;

  constructor(
    @Inject(KAFKA_MODULE_OPTIONS)
    private readonly options: KafkaModuleOptions,
  ) {
    this.kafka = new Kafka({
      clientId: options.clientId,
      brokers: [...options.brokers],
    });

    const producerOptions: Parameters<Kafka['producer']>[0] = {
      allowAutoTopicCreation: options.producer?.allowAutoTopicCreation ?? true,
    };

    if (options.producer?.transactional) {
      producerOptions.transactionalId =
        options.producer.transactionalId ?? `${options.clientId}-tx`;
    }

    this.producer = this.kafka.producer(producerOptions);
    this.admin = this.kafka.admin();
  }

  async onModuleInit(): Promise<void> {
    await this.admin.connect();
    await this.producer.connect();
    this.logger.log('Kafka producer connected');
  }

  async onModuleDestroy(): Promise<void> {
    await this.producer.disconnect();
    await this.admin.disconnect();
  }

  async send(
    topic: string,
    messages: KafkaSendMessage | KafkaSendMessage[],
  ): Promise<void> {
    const msgs = Array.isArray(messages) ? messages : [messages];
    await this.producer.send({ topic, messages: msgs });
  }

  async emit(
    topic: string,
    data: Record<string, unknown>,
    headers?: KafkaMessageHeaders,
  ): Promise<void> {
    await this.send(topic, {
      value: JSON.stringify(data),
      headers,
    });
  }

  async emitWithTransaction(
    topic: string,
    data: Record<string, unknown>,
    headers?: KafkaMessageHeaders,
  ): Promise<void> {
    if (!this.options.producer?.transactional) {
      return this.emit(topic, data, headers);
    }

    const transaction = await this.producer.transaction();
    try {
      await transaction.send({
        topic,
        messages: [{ value: JSON.stringify(data), headers }],
      });
      await transaction.commit();
    } catch (error) {
      await transaction.abort();
      throw error;
    }
  }

  async ensureTopicExists(topic: string, numPartitions = 1): Promise<void> {
    try {
      const existingTopics = await this.admin.listTopics();
      if (!existingTopics.includes(topic)) {
        await this.admin.createTopics({
          topics: [{ topic, numPartitions }],
        });
        this.logger.log(`Created topic: ${topic}`);
      }
    } catch {
      this.logger.warn(`Failed to ensure topic exists: ${topic}`);
    }
  }

  getProducer(): Producer {
    return this.producer;
  }
}
