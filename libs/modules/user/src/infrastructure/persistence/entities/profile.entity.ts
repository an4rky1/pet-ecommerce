import { Entity, Column, PrimaryColumn, OneToOne, UpdateDateColumn } from 'typeorm';
import { UserEntity } from './user.entity';

@Entity('profiles')
export class ProfileEntity {
  @PrimaryColumn('uuid')
  userId: string;

  @OneToOne(() => UserEntity, { onDelete: 'CASCADE' })
  user: UserEntity;

  @Column({ name: 'display_name' })
  displayName: string;

  @Column({ name: 'avatar_url', nullable: true })
  avatarUrl: string;

  @Column({ type: 'text', default: '' })
  bio: string;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
