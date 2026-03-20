export enum UserRole {
  APPLICANT = 'applicant',
  TECHNICIAN = 'technician',
  ADMIN = 'admin',
}

export enum WorkOrderStatus {
  PENDING = 'pending',
  ASSIGNED = 'assigned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum DeviceStatus {
  NORMAL = 'normal',
  UNDER_MAINTENANCE = 'under_maintenance',
  REPAIRED = 'repaired',
  SCRAPPED = 'scrapped',
}

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export interface Device {
  id: string;
  name: string;
  serial_number: string;
  location: string;
  status: DeviceStatus;
  description?: string;
  created_at: Date;
  updated_at: Date;
}

export interface WorkOrder {
  id: string;
  title: string;
  description: string;
  device_id: string;
  applicant_id: string;
  technician_id?: string;
  status: WorkOrderStatus;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  notes?: string;
  created_at: Date;
  updated_at: Date;
  completed_at?: Date;
}

export interface OperationLog {
  id: string;
  user_id: string;
  action: string;
  resource: string;
  resource_id?: string;
  details?: string;
  ip_address: string;
  user_agent?: string;
  created_at: Date;
}
