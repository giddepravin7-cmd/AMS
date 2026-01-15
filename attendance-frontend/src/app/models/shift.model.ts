export interface Shift {
  id: number;
  shiftName: string;
  shiftType: 'morning' | 'evening' | 'night' | 'general' | 'flexible';
  startTime: string;
  endTime: string;
  gracePeriodMinutes: number;
  breakDurationMinutes: number;
  workingHours: number;
  weeklyOffs: number[];
  isActive: boolean;
  description?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ShiftAssignment {
  id: number;
  employeeId: string;
  employeeName: string;
  shiftId: number;
  assignmentType: 'permanent' | 'temporary' | 'rotating';
  effectiveFrom: string;
  effectiveTo?: string;
  isActive: boolean;
  assignedBy: string;
  remarks?: string;
  createdAt?: string;
  updatedAt?: string;
  shift?: Shift;
}

export interface ShiftChangeRequest {
  id: number;
  employeeId: string;
  employeeName: string;
  currentShiftId: number;
  requestedShiftId: number;
  requestType: 'permanent' | 'temporary';
  effectiveFrom: string;
  effectiveTo?: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedDate?: string;
  hrRemarks?: string;
  appliedDate: string;
  currentShift?: Shift;
  requestedShift?: Shift;
}

export interface ShiftChangeRequestForm {
  employeeId: string;
  employeeName: string;
  currentShiftId: number;
  requestedShiftId: number;
  requestType: 'permanent' | 'temporary';
  effectiveFrom: string;
  effectiveTo?: string;
  reason: string;
}