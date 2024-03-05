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

  @CreateDateColumn()
  createdAt!: Date;
}
