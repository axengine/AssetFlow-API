export enum UserRole {
  APPLICANT = 'applicant',
  TECHNICIAN = 'technician',
  ADMIN = 'admin',
}

export enum WorkOrderStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}

export enum DeviceStatus {
  NORMAL = 'normal',
  UNDER_MAINTENANCE = 'under_maintenance',
  OUT_OF_SERVICE = 'out_of_service',
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
