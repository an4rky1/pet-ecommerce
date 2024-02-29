import { Injectable, Logger } from '@nestjs/common';

export interface ProcessedEvent {
  eventId: string;
  eventType: string;
  processedAt: Date;
  correlationId?: string;
}

export const IProcessedEventsRepository = Symbol(
  'IProcessedEventsRepository',
);

export interface IProcessedEventsRepository {
  exists(eventId: string): Promise<boolean>;
  save(event: ProcessedEvent): Promise<void>;
}

@Injectable()
export class IdempotentConsumer {
  private readonly logger = new Logger(IdempotentConsumer.name);

  constructor(
    private readonly repository: IProcessedEventsRepository,
  ) {}

  async isAlreadyProcessed(eventId: string): Promise<boolean> {
    return this.repository.exists(eventId);
  }

  async markAsProcessed(entry: ProcessedEvent): Promise<void> {
    await this.repository.save(entry);
  }

  async execute(
    eventId: string,
    handler: () => Promise<void>,
    eventType = 'unknown',
    correlationId?: string,
  ): Promise<void> {
    if (await this.isAlreadyProcessed(eventId)) {
      this.logger.debug(`Event already processed: ${eventId}`);
      return;
    }

    await handler();

    await this.markAsProcessed({
      eventId,
      eventType,
      processedAt: new Date(),
      correlationId,
    });

    this.logger.debug(`Event marked as processed: ${eventId}`);
  }
}
