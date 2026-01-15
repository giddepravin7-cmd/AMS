import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Attendance, AttendanceStats } from '../models/attendance.model';

@Injectable({
  providedIn: 'root'
})
export class AttendanceService {
  // ✅ CHANGE: Update port from 3000 to 5000
  private apiUrl = 'http://localhost:5000/api/attendance';

  constructor(private http: HttpClient) {}

  checkIn(employeeId: string, employeeName: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/checkin`, {
      employeeId,
      employeeName
    });
  }

  checkOut(employeeId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/checkout`, {
      employeeId
    });
  }

  getTodayAttendance(employeeId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/today/${employeeId}`);
  }

  getEmployeeStats(employeeId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/stats/${employeeId}`);
  }

  getAllAttendance(): Observable<any> {
    return this.http.get(`${this.apiUrl}/all`);
  }

  getAttendanceByDate(date: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/date/${date}`);
  }

  getEmployeeAttendance(employeeId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/employee/${employeeId}`);
  }
}