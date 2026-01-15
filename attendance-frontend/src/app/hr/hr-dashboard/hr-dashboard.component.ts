import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LeaveService } from '../../services/leave.service';
import { User } from '../../models/user.model';
import { Leave } from '../../models/leave.model';
import { RegularizationService } from '../../services/regularization.service';
import { Regularization } from '../../models/regularization.model';
import { ShiftService } from '../../services/shift.service';
import { Shift, ShiftAssignment, ShiftChangeRequest } from '../../models/shift.model';

@Component({
  selector: 'app-hr-dashboard',
  templateUrl: './hr-dashboard.component.html',
  styleUrls: ['./hr-dashboard.component.css']
})
export class HrDashboardComponent implements OnInit {
  currentUser: User | null = null;
  
  // Tab management
activeTab: 'overview' | 'leaves' | 'regularization' | 'shift' = 'overview';
  
  // Leave data
  allLeaves: Leave[] = [];
  pendingLeaves: Leave[] = [];
  approvedLeaves: Leave[] = [];
  rejectedLeaves: Leave[] = [];

  // Regularization data
allRegularizations: Regularization[] = [];
pendingRegularizations: Regularization[] = [];
approvedRegularizations: Regularization[] = [];
rejectedRegularizations: Regularization[] = [];

// Regularization filter
regularizationFilter: 'all' | 'pending' | 'approved' | 'rejected' = 'all';

// Regularization modal
showRegularizationModal = false;
selectedRegularization: Regularization | null = null;
regularizationActionType: 'approve' | 'reject' | null = null;
regularizationRemarks = '';
  
  // Filter
  leaveFilter: 'all' | 'pending' | 'approved' | 'rejected' = 'all';
  
  // Stats
  stats = {
  totalEmployees: 0,
  presentToday: 0,
  pendingLeaveRequests: 0,
  approvedLeaves: 0,
  rejectedLeaves: 0,
  pendingRegularizations: 0,
  approvedRegularizations: 0,
  rejectedRegularizations: 0,
  totalShifts: 0, // ADD THIS
  totalAssignments: 0, // ADD THIS
  pendingShiftChangeRequests: 0, // ADD THIS
  approvedShiftChangeRequests: 0, // ADD THIS
  rejectedShiftChangeRequests: 0 // ADD THIS
};

  // Shift Management Data
allShifts: Shift[] = [];
allShiftAssignments: ShiftAssignment[] = [];
allShiftChangeRequests: ShiftChangeRequest[] = [];
pendingShiftChangeRequests: ShiftChangeRequest[] = [];
approvedShiftChangeRequests: ShiftChangeRequest[] = [];
rejectedShiftChangeRequests: ShiftChangeRequest[] = [];

// Shift tabs
shiftManagementTab: 'shifts' | 'assignments' | 'requests' = 'shifts';
shiftChangeRequestFilter: 'all' | 'pending' | 'approved' | 'rejected' = 'all';

// Shift forms
shiftForm = {
  shiftName: '',
  shiftType: 'general' as 'morning' | 'evening' | 'night' | 'general' | 'flexible',
  startTime: '',
  endTime: '',
  gracePeriodMinutes: 15,
  breakDurationMinutes: 60,
  workingHours: 9,
  weeklyOffs: [0, 6], // Sunday and Saturday
  description: '',
  createdBy: ''
};

assignmentForm = {
  employeeId: '',
  employeeName: '',
  shiftId: 0,
  assignmentType: 'permanent' as 'permanent' | 'temporary' | 'rotating',
  effectiveFrom: '',
  effectiveTo: '',
  assignedBy: '',
  remarks: ''
};

isEditingShift = false;
editingShiftId: number | null = null;

// Shift Change Request Modal
showShiftChangeModal = false;
selectedShiftChangeRequest: ShiftChangeRequest | null = null;
shiftChangeActionType: 'approve' | 'reject' | null = null;
shiftChangeRemarks = '';
  
  // UI state
  loading = false;
  message = '';
  messageType: 'success' | 'error' | '' = '';
  
  // Modal for approve/reject
  showModal = false;
  selectedLeave: Leave | null = null;
  actionType: 'approve' | 'reject' | null = null;
  remarks = '';

  constructor(
    private authService: AuthService,
    private leaveService: LeaveService,
    private regularizationService: RegularizationService, // ADD THIS
    private shiftService: ShiftService, // ADD THIS
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUserValue;
    
    if (this.currentUser && this.currentUser.role === 'hr') {
      this.loadAllLeaves();
    } else {
      this.router.navigate(['/login']);
    }
  }

  // ==================== DATA LOADING ====================
  
  loadAllLeaves(): void {
    this.loading = true;
    
    this.leaveService.getAllLeaves().subscribe({
      next: (response) => {
        if (response.success) {
          this.allLeaves = response.data;
          this.filterLeaves();
          this.calculateStats();
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading leaves:', error);
        this.showMessage('Failed to load leave requests', 'error');
        this.loading = false;
      }
    });
  }

  filterLeaves(): void {
    this.pendingLeaves = this.allLeaves.filter(leave => leave.status === 'pending');
    this.approvedLeaves = this.allLeaves.filter(leave => leave.status === 'approved');
    this.rejectedLeaves = this.allLeaves.filter(leave => leave.status === 'rejected');
  }

  calculateStats(): void {
    this.stats.pendingLeaveRequests = this.pendingLeaves.length;
    this.stats.approvedLeaves = this.approvedLeaves.length;
    this.stats.rejectedLeaves = this.rejectedLeaves.length;
  }

  get filteredLeaves(): Leave[] {
    switch (this.leaveFilter) {
      case 'pending':
        return this.pendingLeaves;
      case 'approved':
        return this.approvedLeaves;
      case 'rejected':
        return this.rejectedLeaves;
      default:
        return this.allLeaves;
    }
  }

  // ==================== LEAVE ACTIONS ====================
  
  openApproveModal(leave: Leave): void {
    this.selectedLeave = leave;
    this.actionType = 'approve';
    this.remarks = '';
    this.showModal = true;
  }

  openRejectModal(leave: Leave): void {
    this.selectedLeave = leave;
    this.actionType = 'reject';
    this.remarks = '';
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedLeave = null;
    this.actionType = null;
    this.remarks = '';
  }

  confirmAction(): void {
    if (!this.selectedLeave || !this.actionType || !this.currentUser) {
      return;
    }

    const status = this.actionType === 'approve' ? 'approved' : 'rejected';
    const leaveId = this.selectedLeave.id;
    const approvedBy = this.currentUser.name;

    this.loading = true;
    
    this.leaveService.updateLeaveStatus(leaveId, status, approvedBy, this.remarks).subscribe({
      next: (response) => {
        if (response.success) {
          this.showMessage(
            `Leave request ${status} successfully!`, 
            'success'
          );
          this.loadAllLeaves();
          this.closeModal();
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error updating leave:', error);
        this.showMessage(
          error.error?.message || 'Failed to update leave request', 
          'error'
        );
        this.loading = false;
      }
    });
  }

  // ==================== UTILITY METHODS ====================
  
setActiveTab(tab: 'overview' | 'leaves' | 'regularization' | 'shift'): void {
  this.activeTab = tab;
  if (tab === 'leaves') {
    this.loadAllLeaves();
  } else if (tab === 'regularization') {
    this.loadAllRegularizations();
  } else if (tab === 'shift') { // ADD THIS
    this.loadAllShifts();
    this.loadAllShiftAssignments();
    this.loadAllShiftChangeRequests();
  }
}

  setLeaveFilter(filter: 'all' | 'pending' | 'approved' | 'rejected'): void {
    this.leaveFilter = filter;
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'pending': 'status-pending',
      'approved': 'status-approved',
      'rejected': 'status-rejected'
    };
    return classes[status] || '';
  }

  getLeaveTypeClass(leaveType: string): string {
    const classes: { [key: string]: string } = {
      'casual': 'badge-casual',
      'sick': 'badge-sick',
      'annual': 'badge-annual'
    };
    return classes[leaveType] || '';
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

  showMessage(text: string, type: 'success' | 'error'): void {
    this.message = text;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
      this.messageType = '';
    }, 4000);
  }

  logout(): void {
    this.authService.logout();
  }


  // ==================== REGULARIZATION METHODS ====================

loadAllRegularizations(): void {
  this.loading = true;
  
  this.regularizationService.getAllRegularizations().subscribe({
    next: (response) => {
      if (response.success) {
        this.allRegularizations = response.data;
        this.filterRegularizations();
        this.calculateRegularizationStats();
      }
      this.loading = false;
    },
    error: (error) => {
      console.error('Error loading regularizations:', error);
      this.showMessage('Failed to load regularization requests', 'error');
      this.loading = false;
    }
  });
}

filterRegularizations(): void {
  this.pendingRegularizations = this.allRegularizations.filter(reg => reg.status === 'pending');
  this.approvedRegularizations = this.allRegularizations.filter(reg => reg.status === 'approved');
  this.rejectedRegularizations = this.allRegularizations.filter(reg => reg.status === 'rejected');
}

calculateRegularizationStats(): void {
  this.stats.pendingRegularizations = this.pendingRegularizations.length;
  this.stats.approvedRegularizations = this.approvedRegularizations.length;
  this.stats.rejectedRegularizations = this.rejectedRegularizations.length;
}

get filteredRegularizations(): Regularization[] {
  switch (this.regularizationFilter) {
    case 'pending':
      return this.pendingRegularizations;
    case 'approved':
      return this.approvedRegularizations;
    case 'rejected':
      return this.rejectedRegularizations;
    default:
      return this.allRegularizations;
  }
}

setRegularizationFilter(filter: 'all' | 'pending' | 'approved' | 'rejected'): void {
  this.regularizationFilter = filter;
}

openApproveRegularizationModal(regularization: Regularization): void {
  this.selectedRegularization = regularization;
  this.regularizationActionType = 'approve';
  this.regularizationRemarks = '';
  this.showRegularizationModal = true;
}

openRejectRegularizationModal(regularization: Regularization): void {
  this.selectedRegularization = regularization;
  this.regularizationActionType = 'reject';
  this.regularizationRemarks = '';
  this.showRegularizationModal = true;
}

closeRegularizationModal(): void {
  this.showRegularizationModal = false;
  this.selectedRegularization = null;
  this.regularizationActionType = null;
  this.regularizationRemarks = '';
}

confirmRegularizationAction(): void {
  if (!this.selectedRegularization || !this.regularizationActionType || !this.currentUser) {
    return;
  }

  const status = this.regularizationActionType === 'approve' ? 'approved' : 'rejected';
  const regularizationId = this.selectedRegularization.id;
  const approvedBy = this.currentUser.name;

  this.loading = true;
  
  this.regularizationService.updateRegularizationStatus(
    regularizationId, 
    status, 
    approvedBy, 
    this.regularizationRemarks
  ).subscribe({
    next: (response) => {
      if (response.success) {
        this.showMessage(
          `Regularization request ${status} successfully!`, 
          'success'
        );
        this.loadAllRegularizations();
        this.closeRegularizationModal();
      }
      this.loading = false;
    },
    error: (error) => {
      console.error('Error updating regularization:', error);
      this.showMessage(
        error.error?.message || 'Failed to update regularization request', 
        'error'
      );
      this.loading = false;
    }
  });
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

getRegularizationStatusClass(status: string): string {
  const classes: { [key: string]: string } = {
    'pending': 'status-pending',
    'approved': 'status-approved',
    'rejected': 'status-rejected'
  };
  return classes[status] || '';
}


// ==================== SHIFT MANAGEMENT METHODS ====================

loadAllShifts(): void {
  this.loading = true;
  
  this.shiftService.getAllShifts().subscribe({
    next: (response) => {
      if (response.success) {
        this.allShifts = response.data;
        this.stats.totalShifts = this.allShifts.filter(s => s.isActive).length;
      }
      this.loading = false;
    },
    error: (error) => {
      console.error('Error loading shifts:', error);
      this.showMessage('Failed to load shifts', 'error');
      this.loading = false;
    }
  });
}

loadAllShiftAssignments(): void {
  this.shiftService.getAllAssignments().subscribe({
    next: (response) => {
      if (response.success) {
        this.allShiftAssignments = response.data;
        this.stats.totalAssignments = this.allShiftAssignments.filter(a => a.isActive).length;
      }
    },
    error: (error) => {
      console.error('Error loading assignments:', error);
    }
  });
}

loadAllShiftChangeRequests(): void {
  this.shiftService.getAllShiftChangeRequests().subscribe({
    next: (response) => {
      if (response.success) {
        this.allShiftChangeRequests = response.data;
        this.filterShiftChangeRequests();
        this.calculateShiftChangeStats();
      }
    },
    error: (error) => {
      console.error('Error loading shift change requests:', error);
    }
  });
}

filterShiftChangeRequests(): void {
  this.pendingShiftChangeRequests = this.allShiftChangeRequests.filter(r => r.status === 'pending');
  this.approvedShiftChangeRequests = this.allShiftChangeRequests.filter(r => r.status === 'approved');
  this.rejectedShiftChangeRequests = this.allShiftChangeRequests.filter(r => r.status === 'rejected');
}

calculateShiftChangeStats(): void {
  this.stats.pendingShiftChangeRequests = this.pendingShiftChangeRequests.length;
  this.stats.approvedShiftChangeRequests = this.approvedShiftChangeRequests.length;
  this.stats.rejectedShiftChangeRequests = this.rejectedShiftChangeRequests.length;
}

get filteredShiftChangeRequests(): ShiftChangeRequest[] {
  switch (this.shiftChangeRequestFilter) {
    case 'pending':
      return this.pendingShiftChangeRequests;
    case 'approved':
      return this.approvedShiftChangeRequests;
    case 'rejected':
      return this.rejectedShiftChangeRequests;
    default:
      return this.allShiftChangeRequests;
  }
}

setShiftManagementTab(tab: 'shifts' | 'assignments' | 'requests'): void {
  this.shiftManagementTab = tab;
}

setShiftChangeRequestFilter(filter: 'all' | 'pending' | 'approved' | 'rejected'): void {
  this.shiftChangeRequestFilter = filter;
}

onSubmitShift(): void {
  if (!this.validateShiftForm()) {
    this.showMessage('Please fill all required fields', 'error');
    return;
  }

  this.loading = true;
  this.shiftForm.createdBy = this.currentUser?.name || 'HR';

  if (this.isEditingShift && this.editingShiftId) {
    // Update existing shift
    this.shiftService.updateShift(this.editingShiftId, this.shiftForm).subscribe({
      next: (response) => {
        if (response.success) {
          this.showMessage('Shift updated successfully!', 'success');
          this.resetShiftForm();
          this.loadAllShifts();
        }
        this.loading = false;
      },
      error: (error) => {
        this.showMessage(error.error?.message || 'Failed to update shift', 'error');
        this.loading = false;
      }
    });
  } else {
    // Create new shift
    this.shiftService.createShift(this.shiftForm).subscribe({
      next: (response) => {
        if (response.success) {
          this.showMessage('Shift created successfully!', 'success');
          this.resetShiftForm();
          this.loadAllShifts();
        }
        this.loading = false;
      },
      error: (error) => {
        this.showMessage(error.error?.message || 'Failed to create shift', 'error');
        this.loading = false;
      }
    });
  }
}

editShift(shift: Shift): void {
  this.isEditingShift = true;
  this.editingShiftId = shift.id;
  this.shiftForm = {
    shiftName: shift.shiftName,
    shiftType: shift.shiftType,
    startTime: shift.startTime,
    endTime: shift.endTime,
    gracePeriodMinutes: shift.gracePeriodMinutes,
    breakDurationMinutes: shift.breakDurationMinutes,
    workingHours: shift.workingHours,
    weeklyOffs: shift.weeklyOffs,
    description: shift.description || '',
    createdBy: shift.createdBy || ''
  };
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

deleteShift(shiftId: number): void {
  if (!confirm('Are you sure you want to delete this shift?')) {
    return;
  }

  this.shiftService.deleteShift(shiftId).subscribe({
    next: (response) => {
      if (response.success) {
        this.showMessage('Shift deleted successfully!', 'success');
        this.loadAllShifts();
      }
    },
    error: (error) => {
      this.showMessage(error.error?.message || 'Failed to delete shift', 'error');
    }
  });
}

onSubmitAssignment(): void {
  if (!this.validateAssignmentForm()) {
    this.showMessage('Please fill all required fields', 'error');
    return;
  }

  this.loading = true;
  this.assignmentForm.assignedBy = this.currentUser?.name || 'HR';

  // ADD THIS LOG
  console.log('📤 Submitting assignment:', this.assignmentForm);

  this.shiftService.assignShift(this.assignmentForm).subscribe({
    next: (response) => {
      console.log('✅ Assignment response:', response); // ADD THIS
      if (response.success) {
        this.showMessage('Shift assigned successfully!', 'success');
        this.resetAssignmentForm();
        this.loadAllShiftAssignments();
      }
      this.loading = false;
    },
    error: (error) => {
      console.error('❌ Assignment error:', error); // ADD THIS
      this.showMessage(error.error?.message || 'Failed to assign shift', 'error');
      this.loading = false;
    }
  });
}

deleteAssignment(assignmentId: number): void {
  if (!confirm('Are you sure you want to delete this assignment?')) {
    return;
  }

  this.shiftService.deleteAssignment(assignmentId).subscribe({
    next: (response) => {
      if (response.success) {
        this.showMessage('Assignment deleted successfully!', 'success');
        this.loadAllShiftAssignments();
      }
    },
    error: (error) => {
      this.showMessage(error.error?.message || 'Failed to delete assignment', 'error');
    }
  });
}

openApproveShiftChangeModal(request: ShiftChangeRequest): void {
  this.selectedShiftChangeRequest = request;
  this.shiftChangeActionType = 'approve';
  this.shiftChangeRemarks = '';
  this.showShiftChangeModal = true;
}

openRejectShiftChangeModal(request: ShiftChangeRequest): void {
  this.selectedShiftChangeRequest = request;
  this.shiftChangeActionType = 'reject';
  this.shiftChangeRemarks = '';
  this.showShiftChangeModal = true;
}

closeShiftChangeModal(): void {
  this.showShiftChangeModal = false;
  this.selectedShiftChangeRequest = null;
  this.shiftChangeActionType = null;
  this.shiftChangeRemarks = '';
}

confirmShiftChangeAction(): void {
  if (!this.selectedShiftChangeRequest || !this.shiftChangeActionType || !this.currentUser) {
    return;
  }

  const status = this.shiftChangeActionType === 'approve' ? 'approved' : 'rejected';
  const requestId = this.selectedShiftChangeRequest.id;
  const approvedBy = this.currentUser.name;

  this.loading = true;

  this.shiftService.updateShiftChangeRequestStatus(
    requestId,
    status,
    approvedBy,
    this.shiftChangeRemarks
  ).subscribe({
    next: (response) => {
      if (response.success) {
        this.showMessage(`Shift change request ${status} successfully!`, 'success');
        this.loadAllShiftChangeRequests();
        this.closeShiftChangeModal();
      }
      this.loading = false;
    },
    error: (error) => {
      this.showMessage(error.error?.message || 'Failed to update request', 'error');
      this.loading = false;
    }
  });
}

validateShiftForm(): boolean {
  const form = this.shiftForm;
  return !!(form.shiftName && form.shiftType && form.startTime && 
            form.endTime && form.workingHours > 0);
}

validateAssignmentForm(): boolean {
  const form = this.assignmentForm;
  return !!(form.employeeId && form.employeeName && form.shiftId && form.effectiveFrom);
}

resetShiftForm(): void {
  this.shiftForm = {
    shiftName: '',
    shiftType: 'general',
    startTime: '',
    endTime: '',
    gracePeriodMinutes: 15,
    breakDurationMinutes: 60,
    workingHours: 9,
    weeklyOffs: [0, 6],
    description: '',
    createdBy: ''
  };
  this.isEditingShift = false;
  this.editingShiftId = null;
}

resetAssignmentForm(): void {
  this.assignmentForm = {
    employeeId: '',
    employeeName: '',
    shiftId: 0,
    assignmentType: 'permanent',
    effectiveFrom: '',
    effectiveTo: '',
    assignedBy: '',
    remarks: ''
  };
}

getShiftTypeClass(shiftType: string): string {
  const classes: { [key: string]: string } = {
    'morning': 'badge-morning',
    'evening': 'badge-evening',
    'night': 'badge-night',
    'general': 'badge-general',
    'flexible': 'badge-flexible'
  };
  return classes[shiftType] || '';
}

getAssignmentTypeClass(assignmentType: string): string {
  return 'assignment-badge-' + assignmentType;
}

getShiftChangeStatusClass(status: string): string {
  const classes: { [key: string]: string } = {
    'pending': 'status-pending',
    'approved': 'status-approved',
    'rejected': 'status-rejected'
  };
  return classes[status] || '';
}


}