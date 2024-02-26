import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { SessionEntity } from './session.entity';
import { OAuthAccountEntity } from './oauth-account.entity';

@Entity('user_accounts')
export class UserAccountEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column({ name: 'password_hash', nullable: true })
  passwordHash: string;

  @Column({ default: 'active' })
  status: string;

  @OneToMany(() => SessionEntity, session => session.user, { cascade: true })
  sessions: SessionEntity[];

  @OneToMany(() => OAuthAccountEntity, oauth => oauth.user, { cascade: true })
  oauthAccounts: OAuthAccountEntity[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
