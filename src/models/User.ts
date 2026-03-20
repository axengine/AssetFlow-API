import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { UserRole } from './enums';
import { WorkOrder } from './WorkOrder';
import { OperationLog } from './OperationLog';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true, length: 50 })
  username!: string;

  @Column({ unique: true, length: 100 })
  email!: string;

  @Column({ length: 255 })
  password!: string;

  @Column({ length: 50 })
  firstName!: string;

  @Column({ length: 50 })
  lastName!: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.APPLICANT,
  })
  role!: UserRole;

  @Column({ default: true })
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => WorkOrder, (workOrder) => workOrder.applicant)
  createdWorkOrders!: WorkOrder[];

  @OneToMany(() => WorkOrder, (workOrder) => workOrder.technician)
  assignedWorkOrders!: WorkOrder[];

  @OneToMany(() => OperationLog, (log) => log.user)
  operationLogs!: OperationLog[];

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}