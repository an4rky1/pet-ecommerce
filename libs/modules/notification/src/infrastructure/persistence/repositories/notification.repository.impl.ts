import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { NotificationEntity } from '../entities/notification.entity';
import { INotificationRepository } from '../../domain/ports/index';
import { Notification } from '../../domain/entities/notification.entity';

@Injectable()
export class NotificationRepository implements INotificationRepository {
  constructor(
    @InjectRepository(NotificationEntity)
    private readonly entityRepo: Repository<NotificationEntity>,
  ) {}

  async save(notification: Notification): Promise<Notification> {
    const entity = this.toEntity(notification);
    const saved = await this.entityRepo.save(entity);
    return this.toDomain(saved);
  }

  async findByUserId(userId: string): Promise<Notification[]> {
    const entities = await this.entityRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    return entities.map((e) => this.toDomain(e));
  }

  async findById(id: string): Promise<Notification | null> {
    const entity = await this.entityRepo.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  private toEntity(domain: Notification): NotificationEntity {
    const entity = new NotificationEntity();
    entity.id = domain.id;
    entity.userId = domain.userId;
    entity.type = domain.type;
    entity.channel = domain.channel;
    entity.status = domain.status;
    entity.subject = domain.subject;
    entity.body = domain.body;
    entity.recipient = domain.recipient;
    entity.sentAt = domain.sentAt;
    entity.createdAt = domain.createdAt;
    return entity;
  }

  private toDomain(entity: NotificationEntity): Notification {
    return {
      id: entity.id,
      userId: entity.userId,
      type: entity.type as Notification['type'],
      channel: entity.channel as Notification['channel'],
      status: entity.status as Notification['status'],
      subject: entity.subject,
      body: entity.body,
      recipient: entity.recipient,
      sentAt: entity.sentAt,
      createdAt: entity.createdAt,
    };
  }
}
