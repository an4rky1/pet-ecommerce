import { ModuleMetadata, Type } from '@nestjs/common';
import { BullModuleOptions, BullModuleOptionsFactory } from '@nestjs/bull';

export interface QueueOptions {
  name: string;
  redisUrl?: string;
  defaultJobOptions?: {
    attempts?: number;
    backoff?: { type: 'exponential' | 'fixed'; delay: number };
    removeOnComplete?: boolean | number;
    removeOnFail?: boolean | number;
  };
}

export interface QueueModuleOptions extends Pick<ModuleMetadata, 'imports'> {
  queues: QueueOptions[];
  inject?: Type<BullModuleOptionsFactory>[];
}

export interface IQueueService {
  add<T>(
    queueName: string,
    jobName: string,
    data: T,
    options?: {
      priority?: number;
      delay?: number;
      attempts?: number;
      backoff?: number;
    },
  ): Promise<void>;

  process<T>(
    queueName: string,
    jobName: string,
    processor: (job: {
      id: number;
      data: T;
      attemptsMade: number;
    }) => Promise<void>,
  ): void;
}

export interface QueueJob<T = unknown> {
  id: number;
  name: string;
  data: T;
  attemptsMade: number;
  attempts?: number;
  progress(value: number): Promise<void>;
  update(data: Partial<T>): Promise<void>;
  moveToFailed(error: Error): Promise<void>;
  moveToCompleted(): Promise<void>;
}
