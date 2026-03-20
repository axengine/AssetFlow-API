import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { WorkOrderStatus } from '../types';
import { User } from './user.model';
import { Device } from './device.model';

@Entity('work_orders')
export class WorkOrder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  orderNumber: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({
    type: 'enum',
    enum: WorkOrderStatus,
    default: WorkOrderStatus.PENDING,
  })
  status: WorkOrderStatus;

  @Column({ nullable: true })
  priority: string;

  @Column({ type: 'text', nullable: true })
  repairNotes: string;

  @Column({ nullable: true })
  completedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.createdWorkOrders, { eager: true })
  @JoinColumn({ name: 'applicantId' })
  applicant: User;

  @Column()
  applicantId: string;

  @ManyToOne(() => User, (user) => user.assignedWorkOrders, {
    nullable: true,
    eager: true,
  })
  @JoinColumn({ name: 'technicianId' })
  technician: User;

  @Column({ nullable: true })
  technicianId: string;

  @ManyToOne(() => Device, (device) => device.workOrders, { eager: true })
  @JoinColumn({ name: 'deviceId' })
  device: Device;

  @Column()
  deviceId: string;
}
