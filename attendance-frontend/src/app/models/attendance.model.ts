export interface Attendance {
  id?: number;
  employeeId: string;
  employeeName: string;
  date: string;
  checkInTime?: string;
  checkOutTime?: string;
  status: 'present' | 'absent' | 'checked-in';
  workingHours?: number;
}

export interface AttendanceStats {
  totalDays: number;
  daysPresent: number;
  totalHours: number;
}