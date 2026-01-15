import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Shift, ShiftAssignment, ShiftChangeRequest } from '../models/shift.model';

@Injectable({
  providedIn: 'root'
})
export class ShiftService {
  private apiUrl = 'http://localhost:5000/api/shift';

  constructor(private http: HttpClient) {}

  // ==================== SHIFT CRUD (HR) ====================

  createShift(shiftData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/create`, shiftData);
  }

  getAllShifts(): Observable<any> {
    return this.http.get(`${this.apiUrl}/all`);
  }

  getActiveShifts(): Observable<any> {
    return this.http.get(`${this.apiUrl}/active`);
  }

  getShiftById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  updateShift(id: number, updates: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, updates);
  }

  deleteShift(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // ==================== SHIFT ASSIGNMENTS (HR) ====================

 assignShift(assignmentData: any): Observable<any> {
  return this.http.post(`${this.apiUrl}/assign`, assignmentData);
}

  getAllAssignments(): Observable<any> {
    return this.http.get(`${this.apiUrl}/assignments/all`);
  }

  getEmployeeCurrentShift(employeeId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/assignments/employee/${employeeId}`);
  }

  getEmployeeShiftHistory(employeeId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/assignments/history/${employeeId}`);
  }

  updateAssignment(id: number, updates: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/assignments/${id}`, updates);
  }

  deleteAssignment(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/assignments/${id}`);
  }

  // ==================== SHIFT CHANGE REQUESTS ====================

  // Employee
  applyShiftChange(requestData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/change-request/apply`, requestData);
  }

  getEmployeeShiftChangeRequests(employeeId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/change-request/employee/${employeeId}`);
  }

  cancelShiftChangeRequest(id: number, employeeId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/change-request/${id}/cancel`, {
      body: { employeeId }
    });
  }

  // HR
  getAllShiftChangeRequests(): Observable<any> {
    return this.http.get(`${this.apiUrl}/change-request/all`);
  }

  updateShiftChangeRequestStatus(id: number, status: string, approvedBy: string, hrRemarks?: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/change-request/${id}/status`, {
      status,
      approvedBy,
      hrRemarks
    });
  }
}