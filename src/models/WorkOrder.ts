import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { WorkOrderStatus } from './enums';
import { User } from './User';
import { Equipment } from './Equipment';

@Entity('work_orders')
export class WorkOrder {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true, length: 50 })
  orderNumber!: string;

  @Column({ length: 200 })
  title!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({
    type: 'enum',
    enum: WorkOrderStatus,
    default: WorkOrderStatus.PENDING_ASSIGNMENT,
  })
  status!: WorkOrderStatus;

  @Column({ type: 'text', nullable: true })
  repairNotes?: string;

  @Column({ type: 'timestamp', nullable: true })
  completedAt?: Date;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @Column({ type: 'uuid' })
  applicantId!: string;

  @ManyToOne(() => User, (user) => user.createdWorkOrders, { nullable: false })
  @JoinColumn({ name: 'applicantId' })
  applicant!: User;

  @Column({ type: 'uuid', nullable: true })
  technicianId?: string;

  @ManyToOne(() => User, (user) => user.assignedWorkOrders, { nullable: true })
  @JoinColumn({ name: 'technicianId' })
  technician?: User;

  @Column({ type: 'uuid' })
  equipmentId!: string;

  @ManyToOne(() => Equipment, (equipment) => equipment.workOrders, { nullable: false })
  @JoinColumn({ name: 'equipmentId' })
  equipment!: Equipment;
}