import { DynamicModule, Module, Global } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { QueueOptions } from './queue.interface';

export const QUEUE_DEFAULT_OPTIONS = {
  attempts: 3,
  backoff: { type: 'exponential' as const, delay: 1000 },
  removeOnComplete: 100,
  removeOnFail: 200,
};

@Global()
@Module({})
export class QueueModule {
  static forRoot(queues: QueueOptions[]): DynamicModule {
    const bullModules = queues.map((queue) => {
      const redisUrl =
        queue.redisUrl || process.env.REDIS_URL || 'redis://localhost:6379';

      return BullModule.forRoot(queue.name, {
        urls: [redisUrl.replace('redis://', '')],
        defaultJobOptions: {
          ...QUEUE_DEFAULT_OPTIONS,
          ...queue.defaultJobOptions,
        },
      });
    });

    return {
      module: QueueModule,
      imports: bullModules,
      exports: bullModules,
    };
  }
}
