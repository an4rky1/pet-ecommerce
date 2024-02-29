import { Logger } from '@nestjs/common';
import { KafkaConsumerService } from './kafka-consumer.service';
import { DLQProducer, DLQEntry } from './dlq-producer';
import { IdempotentConsumer } from './idempotent-consumer';
import { extractCorrelationId } from './kafka-tracing.util';

export interface KafkaTopicConfig {
  topic: string;
  maxRetries?: number;
  retryDelays?: number[];
  skipDLQ?: boolean;
}

export interface KafkaConsumerOptions {
  topics: KafkaTopicConfig[];
  serviceName: string;
}

const KAFKA_HANDLERS_KEY = '__kafka_handlers__';

export function KafkaConsumer(options: KafkaConsumerOptions) {
  return function (constructor: new (...args: unknown[]) => unknown) {
    Reflect.defineMetadata(KAFKA_HANDLERS_KEY, options.topics, constructor);

    const originalInit = constructor.prototype.onModuleInit;

    constructor.prototype.onModuleInit = async function (
      this: Record<string, unknown> & {
        kafkaConsumer: KafkaConsumerService;
        dlqProducer?: DLQProducer;
        idempotentConsumer?: IdempotentConsumer;
        logger: Logger;
      },
    ) {
      const topics = Reflect.getMetadata(
        KAFKA_HANDLERS_KEY,
        constructor,
      ) as KafkaTopicConfig[];

      for (const topicConfig of topics) {
        const handlerName = topicConfig.topic.replace(/[.-]/g, '_');
        const handler = this[handlerName] as
          | ((data: Record<string, unknown>) => Promise<void>)
          | undefined;

        if (!handler) {
          this.logger?.warn(
            `No handler method found for topic: ${topicConfig.topic} (expected method name: ${handlerName})`,
          );
          continue;
        }

        this.kafkaConsumer.subscribe(
          topicConfig.topic,
          async (data, headers) => {
            const correlationId = extractCorrelationId(headers);
            const eventId =
              (data['eventId'] as string) ?? correlationId ?? 'unknown';

            // Idempotency check
            if (this.idempotentConsumer) {
              const alreadyProcessed =
                await this.idempotentConsumer.isAlreadyProcessed(eventId);
              if (alreadyProcessed) {
                this.logger?.debug(
                  `Skipping duplicate event: ${eventId}`,
                );
                return;
              }
            }

            try {
              await handler.call(this, data);

              // Mark as processed after successful handling
              if (this.idempotentConsumer) {
                await this.idempotentConsumer.markAsProcessed({
                  eventId,
                  eventType: topicConfig.topic,
                  processedAt: new Date(),
                  correlationId,
                });
              }
            } catch (error) {
              this.logger?.error(
                `Failed to process ${topicConfig.topic}: ${error instanceof Error ? error.message : error}`,
              );

              // Send to DLQ if enabled
              if (
                !topicConfig.skipDLQ &&
                this.dlqProducer &&
                (topicConfig.maxRetries ?? 0) <= 0
              ) {
                const dlqEntry: DLQEntry = {
                  originalTopic: topicConfig.topic,
                  error:
                    error instanceof Error
                      ? error.message
                      : String(error),
                  timestamp: new Date().toISOString(),
                  retries: 0,
                  payload: data,
                  correlationId,
                  service: options.serviceName,
                };
                await this.dlqProducer.send(dlqEntry);
              }
            }
          },
        );
      }

      await this.kafkaConsumer.start();

      // Call original onModuleInit if exists
      if (originalInit) {
        await originalInit.call(this);
      }
    };
  };
}
