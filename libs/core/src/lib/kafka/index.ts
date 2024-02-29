export type {
  KafkaModuleOptions,
  KafkaConfig,
  KafkaMessageHeaders,
  KafkaMessageEnvelope,
} from './kafka.interface';
export { kafkaSchema, KAFKA_MODULE_OPTIONS } from './kafka.interface';
export { KafkaModule } from './kafka.module';
export { KafkaProducerService } from './kafka-producer.service';
export type { KafkaSendMessage } from './kafka-producer.service';
export { KafkaConsumerService } from './kafka-consumer.service';
export type { MessageHandler } from './kafka-consumer.service';
export { KafkaEventPublisher } from './kafka-event.publisher';
export type { IKafkaDomainEvent } from './kafka-event.publisher';
export { KafkaErrorHandlingConsumer } from './kafka-error-handling.consumer';
export * from './kafka-tracing.util';
export * from './kafka-consumer.decorator';
export * from './dlq-producer';
export * from './idempotent-consumer';
export * from './outbox-processor';
