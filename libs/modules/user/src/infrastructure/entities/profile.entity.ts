import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
} from 'typeorm';

@Entity('profiles')
export class ProfileEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  userId!: string;

  @Column({ type: 'text', default: '' })
  bio!: string;

  @Column({ nullable: true })
  website!: string;

  @Column({ nullable: true })
  location!: string;

  @Column({ nullable: true })
  avatar!: string;

  @UpdateDateColumn()
  updatedAt!: Date;
}
