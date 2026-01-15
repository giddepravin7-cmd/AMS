export interface Leave {
  id: number;
  employeeId: string;
  employeeName: string;
  leaveType: 'casual' | 'sick' | 'annual';
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  appliedDate: string;
  approvedBy?: string;
  approvedDate?: string;
  remarks?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LeaveBalance {
  id: number;
  employeeId: string;
  casualLeave: number;
  sickLeave: number;
  annualLeave: number;
  year: number;
  createdAt?: string;
  updatedAt?: string;
}