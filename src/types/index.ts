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

export enum EquipmentStatus {
  NORMAL = 'normal',
  NEEDS_MAINTENANCE = 'needs_maintenance',
  UNDER_REPAIR = 'under_repair',
  SCRAPPED = 'scrapped',
}

export interface User {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  department?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Equipment {
  id: string;
  name: string;
  serial_number: string;
  category: string;
  location: string;
  status: EquipmentStatus;
  purchase_date?: Date;
  warranty_expiry?: Date;
  last_maintenance_date?: Date;
  specifications?: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
}

export interface WorkOrder {
  id: string;
  equipment_id: string;
  applicant_id: string;
  technician_id?: string;
  title: string;
  description: string;
  status: WorkOrderStatus;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  fault_type: string;
  assigned_at?: Date;
  started_at?: Date;
  completed_at?: Date;
  resolution_notes?: string;
  created_at: Date;
  updated_at: Date;
}

export interface OperationLog {
  id: string;
  user_id: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  details?: Record<string, unknown>;
  ip_address: string;
  user_agent?: string;
  created_at: Date;
}

export interface JWTPayload {
  userId: string;
  username: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends Express.Request {
  user?: JWTPayload;
}
