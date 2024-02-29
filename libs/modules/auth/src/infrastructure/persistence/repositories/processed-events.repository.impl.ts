import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProcessedEventEntity } from '../entities/processed-event.entity';
import {
  IProcessedEventsRepository,
  ProcessedEvent,
} from '@org/core';

@Injectable()
export class TypeOrmProcessedEventsRepository
  implements IProcessedEventsRepository
{
  constructor(
    @InjectRepository(ProcessedEventEntity)
    private readonly repo: Repository<ProcessedEventEntity>,
  ) {}

  async exists(eventId: string): Promise<boolean> {
    const count = await this.repo.count({ where: { eventId } });
    return count > 0;
  }

  async save(event: ProcessedEvent): Promise<void> {
    const entity = this.repo.create({
      eventId: event.eventId,
      eventType: event.eventType,
      correlationId: event.correlationId,
      processedAt: event.processedAt,
    });
    await this.repo.save(entity);
  }
}
