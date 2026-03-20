export enum UserRole {
  APPLICANT = 'applicant',
  TECHNICIAN = 'technician',
  ADMIN = 'admin',
}

export enum WorkOrderStatus {
  PENDING_ASSIGNMENT = 'pending_assignment',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}

export enum EquipmentStatus {
  ACTIVE = 'active',
  IN_REPAIR = 'in_repair',
  OUT_OF_SERVICE = 'out_of_service',
}

export enum OperationType {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  LOGIN = 'login',
  LOGOUT = 'logout',
  STATUS_CHANGE = 'status_change',
}