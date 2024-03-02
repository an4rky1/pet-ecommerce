import { DynamicModule, Module } from '@nestjs/common';
import { KafkaProducerService } from './kafka-producer.service';
import { KafkaConsumerService } from './kafka-consumer.service';
import { DLQProducer } from './dlq-producer';
import {
  IdempotentConsumer,
  IProcessedEventsRepository,
} from './idempotent-consumer';
import { OutboxProcessor, IOutboxRepository } from './outbox-processor';
import { KafkaModuleOptions, KAFKA_MODULE_OPTIONS } from './kafka.interface';

@Module({})
export class KafkaModule {
  static forRoot(options: KafkaModuleOptions): DynamicModule {
    return {
      module: KafkaModule,
      global: true,
      providers: [
        {
          provide: KAFKA_MODULE_OPTIONS,
          useValue: options,
        },
        KafkaProducerService,
        {
          provide: KafkaConsumerService,
          useFactory: (
            opts: KafkaModuleOptions,
            producer: KafkaProducerService,
          ) => new KafkaConsumerService(opts, producer),
          inject: [KAFKA_MODULE_OPTIONS, KafkaProducerService],
        },
        {
          provide: IOutboxRepository,
          useClass: OutboxProcessor,
        },
        {
          provide: OutboxProcessor,
          useFactory: (producer: KafkaProducerService) => {
            return new OutboxProcessor({} as IOutboxRepository, producer);
          },
          inject: [KafkaProducerService],
        },
        DLQProducer,
      ],
      exports: [
        KafkaProducerService,
        KafkaConsumerService,
        DLQProducer,
        IOutboxRepository,
        OutboxProcessor,
      ],
    };
  }

  static forRootWithIdempotency(
    options: KafkaModuleOptions,
    repositoryProvider: {
      provide: typeof IProcessedEventsRepository;
      useExisting: symbol;
    },
  ): DynamicModule {
    const baseModule = this.forRoot(options);

    return {
      ...baseModule,
      providers: [
        ...(baseModule.providers ?? []),
        {
          provide: IProcessedEventsRepository,
          useExisting: repositoryProvider.useExisting,
        },
        IdempotentConsumer,
      ],
      exports: [...(baseModule.exports ?? []), IdempotentConsumer],
    };
  }
}
