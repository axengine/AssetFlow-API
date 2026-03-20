import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { OperationType } from './enums';
import { User } from './User';

@Entity('operation_logs')
export class OperationLog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    type: 'enum',
    enum: OperationType,
  })
  operationType!: OperationType;

  @Column({ length: 100 })
  resourceType!: string;

  @Column({ type: 'uuid', nullable: true })
  resourceId?: string;

  @Column({ type: 'jsonb', nullable: true })
  details?: Record<string, unknown>;

  @Column({ length: 45, nullable: true })
  ipAddress?: string;

  @Column({ length: 200, nullable: true })
  userAgent?: string;

  @CreateDateColumn()
  createdAt!: Date;

  @Column({ type: 'uuid', nullable: true })
  userId?: string;

  @ManyToOne(() => User, (user) => user.operationLogs, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user?: User;
}