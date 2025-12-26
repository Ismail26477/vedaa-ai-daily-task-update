export type UserRole = 'admin' | 'manager' | 'employee' | 'editor';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  managerId?: string;
  createdAt: string;
}

export interface VideoDeliverable {
  id: string;
  title: string;
  driveLink: string;
}

export interface DailyTask {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  checkInTime: string;
  checkOutTime: string;
  projectName: string;
  workingHours: number;
  workDone: string;
  researchDone: string;
  employeeRemarks: string;
  managerRemarks: string;
  adminRemarks: string;
  status: 'pending' | 'reviewed' | 'approved';
  createdAt: string;
  updatedAt: string;
}

export interface EditorTask {
  id: string;
  editorId: string;
  editorName: string;
  submissionDate: string;
  videoDeliverables: VideoDeliverable[];
  remarks: string;
  managerRemarks: string;
  adminRemarks: string;
  status: 'pending' | 'reviewed' | 'approved';
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalEmployees: number;
  totalManagers: number;
  totalTasks: number;
  pendingReviews: number;
}
