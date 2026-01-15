import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AttendanceService } from '../../services/attendance.service';
import { LeaveService } from '../../services/leave.service';
import { User } from '../../models/user.model';
import { Attendance } from '../../models/attendance.model';
import { Leave, LeaveBalance } from '../../models/leave.model';
import { RegularizationService } from '../../services/regularization.service';
import { Regularization, RegularizationRequest } from '../../models/regularization.model';
import { ShiftService } from '../../services/shift.service';
import { Shift, ShiftAssignment, ShiftChangeRequest } from '../../models/shift.model';
import { ProfileService, EmployeeProfile } from '../../services/profile.service';

@Component({
  selector: 'app-employee-dashboard',
  templateUrl: './employee-dashboard.component.html',
  styleUrls: ['./employee-dashboard.component.css']
})
export class EmployeeDashboardComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;


  // Regularization Data
myRegularizations: Regularization[] = [];
regularizationTab: 'apply' | 'history' = 'apply';

// Regularization Form
regularizationForm = {
  employeeId: '',
  employeeName: '',
  date: '',
  requestType: 'missing-checkin',
  requestedCheckInTime: '',
  requestedCheckOutTime: '',
  reason: ''
};

// Shift Management Data
currentShift: ShiftAssignment | null = null;
availableShifts: Shift[] = [];
myShiftChangeRequests: ShiftChangeRequest[] = [];
shiftTab: 'view' | 'change' | 'history' = 'view';

// Shift Change Request Form
shiftChangeForm = {
  employeeId: '',
  employeeName: '',
  currentShiftId: 0,
  requestedShiftId: null as number | null,  // ✅ Use null instead
  requestType: 'temporary' as 'temporary' | 'permanent',
  effectiveFrom: '',
  effectiveTo: '',
  reason: ''
};

// Profile Data
profile: EmployeeProfile | null = null;
profileCompletion: number = 0;
profileTab: 'view' | 'edit' = 'view';
  
 // Active Tab
activeTab: 'attendance' | 'leave' | 'regularization' | 'shift' | 'profile' = 'attendance';
  
  // Attendance Data
  todayAttendance: Attendance | null = null;
  attendanceRecords: Attendance[] = [];
  stats = {
    daysPresent: 0,
    leaveBalance: 0,
    todayStatus: '-'
  };
  
  // Working hours tracking
  workingHoursInfo = {
    currentWorkingHours: 0,
    remainingHours: 0,
    expectedCheckOutTime: '',
    canCheckOut: false
  };
  
  canCheckIn = true;
  canCheckOut = false;
  message = '';
  messageType: 'success' | 'error' | 'warning' | '' = '';
  loading = false;

  // Real-time timer
  private timerInterval: any;

  // Calendar Data
  currentMonth: Date = new Date();
  calendarDays: any[] = [];
  monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'];
  dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Leave Management Data
  leaveBalance: LeaveBalance | null = null;
  myLeaves: Leave[] = [];
  leaveTab: 'apply' | 'history' = 'apply';
  
  // Leave Form
  leaveForm = {
    employeeId: '',
    employeeName: '',
    leaveType: 'casual',
    startDate: '',
    endDate: '',
    reason: ''
  };

  constructor(
    private authService: AuthService,
    private attendanceService: AttendanceService,
    private leaveService: LeaveService,
    private regularizationService: RegularizationService, // ADD THIS
    private shiftService: ShiftService, // ADD THIS
    private profileService: ProfileService,  // ADD THIS LINE
    private router: Router
  ) {}

  getCurrentDate(): string {
  return new Date().toISOString().split('T')[0];
}

ngOnInit(): void {
  this.currentUser = this.authService.currentUserValue;
  console.log('Current User:', this.currentUser);
  
  if (this.currentUser) {
    this.leaveForm.employeeId = String(this.currentUser.id);
    this.leaveForm.employeeName = this.currentUser.name;
    
    // Initialize regularization form
    this.regularizationForm.employeeId = String(this.currentUser.id);
    this.regularizationForm.employeeName = this.currentUser.name;
    
    // Initialize shift change form
    this.shiftChangeForm.employeeId = String(this.currentUser.id);
    this.shiftChangeForm.employeeName = this.currentUser.name;
    
    // Load Attendance Data
    this.loadAttendanceData();
    this.loadAttendanceHistory();
    
    // Load Leave Data
    this.loadLeaveBalance();
    this.loadMyLeaves();

    // Load Regularization Data
    this.loadMyRegularizations();

    // Load Shift Data
    this.loadCurrentShift();
    this.loadAvailableShifts();
    this.loadMyShiftChangeRequests();
    this.loadProfile(); // ADD THIS LINE

    // Start real-time timer for working hours
    this.startWorkingHoursTimer();
  } else {
    this.router.navigate(['/login']);
  }
}


  ngOnDestroy(): void {
    // Clear timer on component destroy
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  // ==================== ATTENDANCE METHODS ====================
  
  loadAttendanceData(): void {
    if (!this.currentUser) return;

    this.loading = true;
    const employeeId = String(this.currentUser.id);
    
    console.log('Loading attendance for employee:', employeeId);

    this.attendanceService.getTodayAttendance(employeeId).subscribe({
      next: (response) => {
        console.log('Today Attendance Response:', response);
        this.todayAttendance = response.data;
        
        // Update working hours info if available
        if (response.additionalInfo) {
          this.workingHoursInfo = response.additionalInfo;
        }
        
        this.updateButtonStates();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading attendance:', error);
        this.todayAttendance = null;
        this.updateButtonStates();
        this.loading = false;
      }
    });

    this.attendanceService.getEmployeeStats(employeeId).subscribe({
      next: (response) => {
        console.log('Stats Response:', response);
        this.stats.daysPresent = response.data.daysPresent || 0;
      },
      error: (error) => {
        console.error('Error loading stats:', error);
      }
    });
  }

  startWorkingHoursTimer(): void {
    // Update working hours every minute
    this.timerInterval = setInterval(() => {
      if (this.todayAttendance && this.todayAttendance.checkInTime && !this.todayAttendance.checkOutTime) {
        this.updateWorkingHours();
      }
    }, 60000); // Update every minute
  }

  updateWorkingHours(): void {
    if (!this.todayAttendance || !this.todayAttendance.checkInTime) return;

    const now = new Date();
    const currentTime = now.toTimeString().split(' ')[0];
    
    const [inHour, inMin] = this.todayAttendance.checkInTime.split(':').map(Number);
    const [currHour, currMin] = currentTime.split(':').map(Number);
    
    const inMinutes = inHour * 60 + inMin;
    const currMinutes = currHour * 60 + currMin;
    
    const workedHours = (currMinutes - inMinutes) / 60;
    const remainingHours = Math.max(0, 9 - workedHours);
    
    this.workingHoursInfo.currentWorkingHours = parseFloat(workedHours.toFixed(2));
    this.workingHoursInfo.remainingHours = parseFloat(remainingHours.toFixed(2));
    this.workingHoursInfo.canCheckOut = workedHours >= 8.5;
    
    // Calculate expected checkout time
    const expectedMinutes = inMinutes + (9 * 60);
    const expectedHour = Math.floor(expectedMinutes / 60);
    const expectedMin = Math.floor(expectedMinutes % 60);
    this.workingHoursInfo.expectedCheckOutTime = 
      `${String(expectedHour).padStart(2, '0')}:${String(expectedMin).padStart(2, '0')}`;
    
    // Update button state
    this.canCheckOut = this.workingHoursInfo.canCheckOut;
    
    // Update status
    if (workedHours >= 9) {
      this.stats.todayStatus = `Working (${workedHours.toFixed(2)}h) - Can check out`;
    } else {
      this.stats.todayStatus = `Working (${workedHours.toFixed(2)}h) - ${remainingHours.toFixed(2)}h remaining`;
    }
  }

  updateButtonStates(): void {
    console.log('Updating button states. Today Attendance:', this.todayAttendance);
    
    if (!this.todayAttendance) {
      this.canCheckIn = true;
      this.canCheckOut = false;
      this.stats.todayStatus = 'Not Checked In';
      this.workingHoursInfo = {
        currentWorkingHours: 0,
        remainingHours: 9,
        expectedCheckOutTime: '',
        canCheckOut: false
      };
    } else if (this.todayAttendance.checkInTime && !this.todayAttendance.checkOutTime) {
      this.canCheckIn = false;
      this.canCheckOut = this.workingHoursInfo.canCheckOut;
      this.updateWorkingHours(); // Initial update
    } else if (this.todayAttendance.checkOutTime) {
      this.canCheckIn = false;
      this.canCheckOut = false;
      this.stats.todayStatus = `Completed (${this.todayAttendance.workingHours}h)`;
    }
    
    console.log('Button States - canCheckIn:', this.canCheckIn, 'canCheckOut:', this.canCheckOut);
  }

  checkIn(): void {
    console.log('Check-in clicked');
    
    if (!this.currentUser) {
      console.error('No current user');
      return;
    }

    this.loading = true;
    const employeeId = String(this.currentUser.id);
    
    console.log('Checking in employee:', employeeId, this.currentUser.name);
    
    this.attendanceService.checkIn(employeeId, this.currentUser.name).subscribe({
      next: (response) => {
        console.log('Check-in response:', response);
        if (response.success) {
          let messageType: 'success' | 'warning' = 'success';
          let message = response.message;
          
          // Check if it's a late check-in
          if (response.checkInStatus === 'late') {
            messageType = 'warning';
          }
          
          this.showMessage(message, messageType);
          this.loadAttendanceData();
          this.loadAttendanceHistory();
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Check-in error:', error);
        this.showMessage(error.error?.message || 'Check-in failed!', 'error');
        this.loading = false;
      }
    });
  }

  checkOut(): void {
    console.log('Check-out clicked');
    
    if (!this.currentUser) {
      console.error('No current user');
      return;
    }

    // Check if minimum hours are completed
    if (this.workingHoursInfo.currentWorkingHours < 8.5) {
      this.showMessage(
        `You need to work ${this.workingHoursInfo.remainingHours.toFixed(2)} more hours. Expected check-out time: ${this.workingHoursInfo.expectedCheckOutTime}`,
        'warning'
      );
      return;
    }

    this.loading = true;
    const employeeId = String(this.currentUser.id);
    
    this.attendanceService.checkOut(employeeId).subscribe({
      next: (response) => {
        console.log('Check-out response:', response);
        if (response.success) {
          this.showMessage(response.message, 'success');
          this.loadAttendanceData();
          this.loadAttendanceHistory();
          
          // Clear timer
          if (this.timerInterval) {
            clearInterval(this.timerInterval);
          }
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Check-out error:', error);
        const errorMsg = error.error?.message || 'Check-out failed!';
        
        // Show remaining hours if available
        if (error.error?.data) {
          const data = error.error.data;
          this.showMessage(
            `${errorMsg} (Remaining: ${data.remainingHours}h)`,
            'error'
          );
        } else {
          this.showMessage(errorMsg, 'error');
        }
        this.loading = false;
      }
    });
  }

  loadAttendanceHistory(): void {
    if (!this.currentUser) return;

    const employeeId = String(this.currentUser.id);
    
    this.attendanceService.getEmployeeAttendance(employeeId).subscribe({
      next: (response) => {
        console.log('Attendance History:', response);
        this.attendanceRecords = response.data || [];
        this.generateCalendar();
      },
      error: (error) => {
        console.error('Error loading attendance history:', error);
        this.attendanceRecords = [];
        this.generateCalendar();
      }
    });
  }

  generateCalendar(): void {
    const year = this.currentMonth.getFullYear();
    const month = this.currentMonth.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const startingDayOfWeek = firstDay.getDay();
    
    const lastDay = new Date(year, month + 1, 0);
    const totalDays = lastDay.getDate();
    
    this.calendarDays = [];
    
    for (let i = 0; i < startingDayOfWeek; i++) {
      this.calendarDays.push({ day: null, status: 'empty' });
    }
    
    for (let day = 1; day <= totalDays; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const attendance = this.attendanceRecords.find(record => record.date === dateStr);
      
      let status = 'no-record';
      
      if (attendance) {
                if (attendance.status === 'present') {
          status = 'present';
        }
        else if (attendance.status === 'checked-in' && !attendance.checkOutTime) {
          status = 'partial'; // UI derived
        }
        else if (attendance.status === 'absent') {
          status = 'absent';
        }

      }
      
      const today = new Date();
      const isToday = day === today.getDate() && 
                      month === today.getMonth() && 
                      year === today.getFullYear();
      
      const currentDate = new Date(year, month, day);
      const isFuture = currentDate > today;
      
      this.calendarDays.push({
        day: day,
        date: dateStr,
        status: isFuture ? 'future' : status,
        isToday: isToday,
        attendance: attendance
      });
    }
  }

  previousMonth(): void {
    this.currentMonth = new Date(
      this.currentMonth.getFullYear(),
      this.currentMonth.getMonth() - 1,
      1
    );
    this.generateCalendar();
  }

  nextMonth(): void {
    this.currentMonth = new Date(
      this.currentMonth.getFullYear(),
      this.currentMonth.getMonth() + 1,
      1
    );
    this.generateCalendar();
  }

  goToCurrentMonth(): void {
    this.currentMonth = new Date();
    this.loadAttendanceHistory();
  }

  getPresentDaysCount(): number {
    return this.calendarDays.filter(day => day.status === 'present').length;
  }

  getPartialDaysCount(): number {
    return this.calendarDays.filter(day => day.status === 'partial').length;
  }

  getAbsentDaysCount(): number {
    return this.calendarDays.filter(day => day.status === 'absent').length;
  }

  // ==================== LEAVE MANAGEMENT METHODS ====================
  
  loadLeaveBalance(): void {
    if (!this.currentUser) return;
    
    const employeeId = String(this.currentUser.id);
    
    this.leaveService.getLeaveBalance(employeeId).subscribe({
      next: (response) => {
        if (response.success) {
          this.leaveBalance = response.data;
          this.stats.leaveBalance = (response.data.casualLeave || 0) + 
                                    (response.data.sickLeave || 0) + 
                                    (response.data.annualLeave || 0);
        }
      },
      error: (error) => {
        console.error('Error loading leave balance:', error);
      }
    });
  }

  loadMyLeaves(): void {
    if (!this.currentUser) return;
    
    const employeeId = String(this.currentUser.id);
    
    this.leaveService.getEmployeeLeaves(employeeId).subscribe({
      next: (response) => {
        if (response.success) {
          this.myLeaves = response.data;
        }
      },
      error: (error) => {
        console.error('Error loading leaves:', error);
      }
    });
  }

  get totalDays(): number {
    if (this.leaveForm.startDate && this.leaveForm.endDate) {
      const start = new Date(this.leaveForm.startDate);
      const end = new Date(this.leaveForm.endDate);
      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      return days > 0 ? days : 0;
    }
    return 0;
  }

  onSubmitLeave(): void {
    if (!this.validateLeaveForm()) {
      this.showMessage('Please fill all required fields', 'error');
      return;
    }

    this.loading = true;
    
    this.leaveService.applyLeave(this.leaveForm).subscribe({
      next: (response) => {
        if (response.success) {
          this.showMessage(response.message || 'Leave applied successfully!', 'success');
          this.resetLeaveForm();
          this.loadLeaveBalance();
          this.loadMyLeaves();
        }
        this.loading = false;
      },
      error: (error) => {
        this.showMessage(error.error?.message || 'Failed to apply leave', 'error');
        this.loading = false;
      }
    });
  }

  cancelLeave(leaveId: number): void {
    if (!confirm('Are you sure you want to cancel this leave request?')) {
      return;
    }

    const employeeId = String(this.currentUser?.id);
    
    this.leaveService.cancelLeave(leaveId, employeeId).subscribe({
      next: (response) => {
        if (response.success) {
          this.showMessage(response.message || 'Leave cancelled successfully!', 'success');
          this.loadMyLeaves();
          this.loadLeaveBalance();
        }
      },
      error: (error) => {
        this.showMessage(error.error?.message || 'Failed to cancel leave', 'error');
      }
    });
  }

  validateLeaveForm(): boolean {
    return !!(
      this.leaveForm.employeeId &&
      this.leaveForm.employeeName &&
      this.leaveForm.leaveType &&
      this.leaveForm.startDate &&
      this.leaveForm.endDate &&
      this.leaveForm.reason
    );
  }

  resetLeaveForm(): void {
    this.leaveForm.startDate = '';
    this.leaveForm.endDate = '';
    this.leaveForm.reason = '';
    this.leaveForm.leaveType = 'casual';
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'pending': 'status-pending',
      'approved': 'status-approved',
      'rejected': 'status-rejected'
    };
    return classes[status] || '';
  }

  formatDate(dateString: string): string {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  }

  // ==================== COMMON METHODS ====================
  
  showMessage(text: string, type: 'success' | 'error' | 'warning'): void {
    this.message = text;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
      this.messageType = '';
    }, 5000); // Increased to 5 seconds for longer messages
  }

setActiveTab(tab: 'attendance' | 'leave' | 'regularization' | 'shift' | 'profile'): void {
  this.activeTab = tab;
  if (tab === 'regularization') {
    this.loadMyRegularizations();
  } else if (tab === 'shift') {
    this.loadCurrentShift();
    this.loadAvailableShifts();
    this.loadMyShiftChangeRequests();
  } else if (tab === 'profile') {  // ADD THIS
    this.loadProfile();
  }
}

  setLeaveTab(tab: 'apply' | 'history'): void {
    this.leaveTab = tab;
  }

  logout(): void {
    // Clear timer
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
    this.authService.logout();
  }


  // ==================== REGULARIZATION METHODS ====================

loadMyRegularizations(): void {
  if (!this.currentUser) return;
  
  const employeeId = String(this.currentUser.id);
  
  this.regularizationService.getEmployeeRegularizations(employeeId).subscribe({
    next: (response) => {
      if (response.success) {
        this.myRegularizations = response.data;
      }
    },
    error: (error) => {
      console.error('Error loading regularizations:', error);
    }
  });
}

onSubmitRegularization(): void {
  if (!this.validateRegularizationForm()) {
    this.showMessage('Please fill all required fields', 'error');
    return;
  }

  this.loading = true;
  
  this.regularizationService.applyRegularization(this.regularizationForm).subscribe({
    next: (response) => {
      if (response.success) {
        this.showMessage(response.message || 'Regularization request submitted successfully!', 'success');
        this.resetRegularizationForm();
        this.loadMyRegularizations();
        this.loadAttendanceHistory(); // Refresh attendance after regularization
      }
      this.loading = false;
    },
    error: (error) => {
      this.showMessage(error.error?.message || 'Failed to submit regularization request', 'error');
      this.loading = false;
    }
  });
}

cancelRegularization(regularizationId: number): void {
  if (!confirm('Are you sure you want to cancel this regularization request?')) {
    return;
  }

  const employeeId = String(this.currentUser?.id);
  
  this.regularizationService.cancelRegularization(regularizationId, employeeId).subscribe({
    next: (response) => {
      if (response.success) {
        this.showMessage(response.message || 'Regularization request cancelled successfully!', 'success');
        this.loadMyRegularizations();
      }
    },
    error: (error) => {
      this.showMessage(error.error?.message || 'Failed to cancel regularization request', 'error');
    }
  });
}

validateRegularizationForm(): boolean {
  const form = this.regularizationForm;
  
  if (!form.employeeId || !form.employeeName || !form.date || !form.requestType || !form.reason) {
    return false;
  }

  // Validate that at least one time is provided
  if (!form.requestedCheckInTime && !form.requestedCheckOutTime) {
    this.showMessage('Please provide at least check-in or check-out time', 'error');
    return false;
  }

  return true;
}

resetRegularizationForm(): void {
  this.regularizationForm.date = '';
  this.regularizationForm.requestType = 'missing-checkin';
  this.regularizationForm.requestedCheckInTime = '';
  this.regularizationForm.requestedCheckOutTime = '';
  this.regularizationForm.reason = '';
}

setRegularizationTab(tab: 'apply' | 'history'): void {
  this.regularizationTab = tab;
}

getRegularizationStatusClass(status: string): string {
  const classes: { [key: string]: string } = {
    'pending': 'status-pending',
    'approved': 'status-approved',
    'rejected': 'status-rejected'
  };
  return classes[status] || '';
}

getRequestTypeLabel(requestType: string): string {
  const labels: { [key: string]: string } = {
    'missing-checkin': 'Missing Check-in',
    'missing-checkout': 'Missing Check-out',
    'forgot-checkin': 'Forgot Check-in',
    'forgot-checkout': 'Forgot Check-out',
    'incorrect-time': 'Incorrect Time',
    'other': 'Other'
  };
  return labels[requestType] || requestType;
}


// ==================== SHIFT MANAGEMENT METHODS ====================

loadCurrentShift(): void {
  if (!this.currentUser) return;
  
  const employeeId = String(this.currentUser.id);
  console.log('🔍 Loading shift for employee:', employeeId); // ADD THIS
  
  this.shiftService.getEmployeeCurrentShift(employeeId).subscribe({
    next: (response) => {
      console.log('✅ Shift Response:', response); // ADD THIS
      if (response.success) {
        this.currentShift = response.data;
        this.shiftChangeForm.currentShiftId = response.data.shiftId;
        console.log('✅ Current Shift Loaded:', this.currentShift); // ADD THIS
      }
    },
    error: (error) => {
      console.error('❌ Error loading shift:', error); // ADD THIS
      console.log('❌ Error details:', error.error); // ADD THIS
      this.currentShift = null;
    }
  });
}

loadAvailableShifts(): void {
  this.shiftService.getActiveShifts().subscribe({
    next: (response) => {
      if (response.success) {
        this.availableShifts = response.data;
      }
    },
    error: (error) => {
      console.error('Error loading shifts:', error);
    }
  });
}

loadMyShiftChangeRequests(): void {
  if (!this.currentUser) return;
  
  const employeeId = String(this.currentUser.id);
  
  this.shiftService.getEmployeeShiftChangeRequests(employeeId).subscribe({
    next: (response) => {
      if (response.success) {
        this.myShiftChangeRequests = response.data;
      }
    },
    error: (error) => {
      console.error('Error loading shift change requests:', error);
    }
  });
}

onSubmitShiftChange(): void {
  if (!this.validateShiftChangeForm()) {
    this.showMessage('Please fill all required fields', 'error');
    return;
  }

  this.loading = true;
  
  this.shiftService.applyShiftChange(this.shiftChangeForm).subscribe({
    next: (response) => {
      if (response.success) {
        this.showMessage(response.message || 'Shift change request submitted successfully!', 'success');
        this.resetShiftChangeForm();
        this.loadMyShiftChangeRequests();
      }
      this.loading = false;
    },
    error: (error) => {
      this.showMessage(error.error?.message || 'Failed to submit shift change request', 'error');
      this.loading = false;
    }
  });
}

cancelShiftChangeRequest(requestId: number): void {
  if (!confirm('Are you sure you want to cancel this shift change request?')) {
    return;
  }

  const employeeId = String(this.currentUser?.id);
  
  this.shiftService.cancelShiftChangeRequest(requestId, employeeId).subscribe({
    next: (response) => {
      if (response.success) {
        this.showMessage(response.message || 'Shift change request cancelled successfully!', 'success');
        this.loadMyShiftChangeRequests();
      }
    },
    error: (error) => {
      this.showMessage(error.error?.message || 'Failed to cancel request', 'error');
    }
  });
}

validateShiftChangeForm(): boolean {
  const form = this.shiftChangeForm;
  
  if (!form.employeeId || !form.employeeName || !form.currentShiftId || 
      !form.requestedShiftId || form.requestedShiftId === null ||  // ✅ Check for null
      !form.effectiveFrom || !form.reason) {
    return false;
  }
  
  if (form.requestType === 'temporary' && !form.effectiveTo) {
    this.showMessage('End date is required for temporary shift changes', 'error');
    return false;
  }

  if (form.currentShiftId === form.requestedShiftId) {
    this.showMessage('Requested shift cannot be the same as current shift', 'error');
    return false;
  }

  return true;
}

resetShiftChangeForm(): void {
  this.shiftChangeForm.requestedShiftId = null;  // ✅ Use null
  this.shiftChangeForm.requestType = 'temporary';
  this.shiftChangeForm.effectiveFrom = '';
  this.shiftChangeForm.effectiveTo = '';
  this.shiftChangeForm.reason = '';
}

setShiftTab(tab: 'view' | 'change' | 'history'): void {
  this.shiftTab = tab;
}

getShiftStatusClass(status: string): string {
  const classes: { [key: string]: string } = {
    'pending': 'status-pending',
    'approved': 'status-approved',
    'rejected': 'status-rejected'
  };
  return classes[status] || '';
}

getShiftName(shiftId: number): string {
  const shift = this.availableShifts.find(s => s.id === shiftId);
  return shift ? shift.shiftName : 'Unknown';
}


// ==================== PROFILE METHODS ====================

loadProfile(): void {
  if (!this.currentUser) return;
  
  this.loading = true;
  const employeeId = String(this.currentUser.id);
  
  this.profileService.getProfile(employeeId).subscribe({
    next: (response) => {
      if (response.success) {
        this.profile = response.data.profile;
        this.profileCompletion = this.profile?.profileCompletion || 0;
      }
      this.loading = false;
    },
    error: (error) => {
      console.error('Error loading profile:', error);
      this.showMessage('Failed to load profile', 'error');
      this.loading = false;
    }
  });
}

setProfileTab(tab: 'view' | 'edit'): void {
  this.profileTab = tab;
}

getCompletionColor(): string {
  if (this.profileCompletion >= 80) return '#4caf50';
  if (this.profileCompletion >= 50) return '#ff9800';
  return '#f44336';
}



}