import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface LeaveResponse {
  success: boolean;
  message?: string;
  data?: any;
  count?: number;
}

@Injectable({
  providedIn: 'root'
})
export class LeaveService {
  private apiUrl = `${environment.apiUrl}/leave`;
  // For local development: private apiUrl = 'http://localhost:5000/api/leave';

  constructor(private http: HttpClient) {}

  // Apply for leave
  applyLeave(leaveData: any): Observable<LeaveResponse> {
    return this.http.post<LeaveResponse>(`${this.apiUrl}/apply`, leaveData);
  }

  // Get employee leaves
  getEmployeeLeaves(employeeId: string): Observable<LeaveResponse> {
    return this.http.get<LeaveResponse>(`${this.apiUrl}/employee/${employeeId}`);
  }

  // Get leave balance
  getLeaveBalance(employeeId: string): Observable<LeaveResponse> {
    return this.http.get<LeaveResponse>(`${this.apiUrl}/balance/${employeeId}`);
  }

  // Cancel leave
  cancelLeave(leaveId: number, employeeId: string): Observable<LeaveResponse> {
    return this.http.delete<LeaveResponse>(`${this.apiUrl}/cancel/${leaveId}`, {
      body: { employeeId }
    });
  }

  // Get all leaves (Admin)
  getAllLeaves(): Observable<LeaveResponse> {
    return this.http.get<LeaveResponse>(`${this.apiUrl}/all`);
  }

  // ✅ UPDATED: Update leave status (Admin) - Now accepts 4 parameters
  updateLeaveStatus(
    leaveId: number, 
    status: string, 
    approvedBy?: string, 
    remarks?: string
  ): Observable<LeaveResponse> {
    const payload = {
      status,
      approvedBy,
      remarks
    };
    return this.http.put<LeaveResponse>(`${this.apiUrl}/status/${leaveId}`, payload);
  }

  // Alternative method if you want to keep the old signature too
  updateLeaveStatusWithPayload(leaveId: number, payload: any): Observable<LeaveResponse> {
    return this.http.put<LeaveResponse>(`${this.apiUrl}/status/${leaveId}`, payload);
  }
}