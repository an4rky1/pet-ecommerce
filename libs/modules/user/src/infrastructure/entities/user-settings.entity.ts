import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
} from 'typeorm';

@Entity('user_settings')
export class UserSettingsEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  userId!: string;

  @Column({ default: true })
  emailNotifications!: boolean;

  @Column({ default: false })
  twoFactorEnabled!: boolean;

  @Column({ default: 'en' })
  language!: string;

  @Column({ default: 'UTC' })
  timezone!: string;

  @UpdateDateColumn()
  updatedAt!: Date;
}
