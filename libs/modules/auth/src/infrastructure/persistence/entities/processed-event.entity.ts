import {
  Entity,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('processed_events')
@Index(['eventId'], { unique: true })
@Index(['processedAt'])
export class ProcessedEventEntity {
  @Column({ primary: true })
  eventId: string;

  @Column({ name: 'event_type' })
  eventType: string;

  @Column({ name: 'correlation_id', nullable: true })
  correlationId?: string;

  @CreateDateColumn({ name: 'processed_at' })
  processedAt: Date;
}
