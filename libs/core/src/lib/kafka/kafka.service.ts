import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Kafka, Producer, Consumer, ProducerRecord, Message } from 'kafkajs';
import type { KafkaModuleOptions } from './kafka.interface';

@Injectable()
export class KafkaService implements OnModuleInit, OnModuleDestroy {
  private kafka: Kafka;
  private producer: Producer;
  private consumer: Consumer;
  private handlers: Map<string, (message: Record<string, unknown>) => void> = new Map();

  constructor(private readonly options: KafkaModuleOptions) {
    this.kafka = new Kafka({
      clientId: options.clientId,
      brokers: options.brokers,
    });
    this.producer = this.kafka.producer(options.producer);
    this.consumer = this.kafka.consumer({ groupId: options.groupId, ...options.consumer });
  }

  async onModuleInit(): Promise<void> {
    await this.producer.connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.producer.disconnect();
    await this.consumer.disconnect();
  }

  async send(topic: string, messages: Message | Message[]): Promise<void> {
    const record: ProducerRecord = {
      topic,
      messages: Array.isArray(messages) ? messages : [messages],
    };
    await this.producer.send(record);
  }

  async emit(topic: string, data: Record<string, unknown>): Promise<void> {
    await this.send(topic, { value: JSON.stringify(data) });
  }

  subscribe(topic: string, handler: (message: Record<string, unknown>) => void): void {
    this.handlers.set(topic, handler);
  }

  async startConsumer(topics: string[]): Promise<void> {
    const isConnected = this.consumer && (this.consumer as unknown as { connected: boolean }).connected;
    const isRunning = (this.consumer as unknown as { running: boolean }).running;

    if (!isConnected) {
      await this.consumer.connect();
    }

    for (const topic of topics) {
      if (!this.handlers.has(topic)) continue;
      try {
        await this.consumer.subscribe({ topic, fromBeginning: this.options.consumer?.fromBeginning });
      } catch {
        // topic already subscribed
      }
    }

    if (!isRunning) {
      await this.consumer.run({
        eachMessage: async ({ topic, message }) => {
          const handler = this.handlers.get(topic);
          if (!handler || !message.value) return;

          const payload = JSON.parse(message.value.toString());
          handler(payload);
        },
      });
    }
  }
}
