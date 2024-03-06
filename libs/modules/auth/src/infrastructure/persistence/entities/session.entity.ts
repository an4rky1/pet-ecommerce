import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
  ManyToOne,
} from 'typeorm';
import { UserAccountEntity } from './user-account.entity';

@Entity('sessions')
@Index(['refreshToken'])
@Index(['userId'])
@Index(['revokedAt'])
export class SessionEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => UserAccountEntity, (user) => user.sessions, {
    onDelete: 'CASCADE',
    eager: false,
  })
  user!: UserAccountEntity;

  @Column()
  userId!: string;

  @Column()
  refreshToken!: string;

  @Column({ nullable: true })
  userAgent!: string;

  @Column({ nullable: true })
  ip!: string;

  @Column()
  expiresAt!: Date;

  @Column({ nullable: true })
  revokedAt!: Date;

  @Column({ nullable: true })
  revokedReason!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
