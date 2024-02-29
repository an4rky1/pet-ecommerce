import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OutboxEventEntity } from '../entities/outbox.entity';
import { IOutboxRepository, OutboxEvent } from '@org/core';

@Injectable()
export class TypeOrmOutboxRepository implements IOutboxRepository {
  constructor(
    @InjectRepository(OutboxEventEntity)
    private readonly repo: Repository<OutboxEventEntity>,
  ) {}

  async findPending(limit = 50): Promise<OutboxEvent[]> {
    const entities = await this.repo.find({
      where: { status: 'pending' },
      order: { createdAt: 'ASC' },
      take: limit,
    });

    return entities.map(this.toDomain);
  }

  async markPublished(id: string): Promise<void> {
    await this.repo.update(id, {
      status: 'published',
      publishedAt: new Date(),
    });
  }

  async markFailed(id: string, error: string): Promise<void> {
    await this.repo.increment({ id }, 'retries', 1);
    await this.repo.update(id, { lastError: error });
  }

  async save(event: Omit<OutboxEvent, 'id' | 'createdAt'>): Promise<void> {
    const entity = this.repo.create({
      eventType: event.eventType,
      topic: event.topic,
      payload: event.payload,
      correlationId: event.correlationId,
      status: event.status,
      retries: event.retries,
      maxRetries: event.maxRetries,
      lastError: event.lastError,
    });
    await this.repo.save(entity);
  }

  private toDomain(entity: OutboxEventEntity): OutboxEvent {
    return {
      id: entity.id,
      eventType: entity.eventType,
      topic: entity.topic,
      payload: entity.payload,
      correlationId: entity.correlationId,
      status: entity.status,
      retries: entity.retries,
      maxRetries: entity.maxRetries,
      createdAt: entity.createdAt,
      publishedAt: entity.publishedAt ?? undefined,
      lastError: entity.lastError ?? undefined,
    };
  }
}
