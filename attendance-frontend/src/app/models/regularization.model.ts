export interface Regularization {
  id: number;
  employeeId: string;
  employeeName: string;
  date: string;
  requestType: 'missing-checkin' | 'missing-checkout' | 'forgot-checkin' | 'forgot-checkout' | 'incorrect-time' | 'other';
  requestedCheckInTime?: string;
  requestedCheckOutTime?: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedDate?: string;
  hrRemarks?: string;
  appliedDate: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface RegularizationRequest {
  employeeId: string;
  employeeName: string;
  date: string;
  requestType: string;
  requestedCheckInTime?: string;
  requestedCheckOutTime?: string;
  reason: string;
}