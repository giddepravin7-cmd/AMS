import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Regularization, RegularizationRequest } from '../models/regularization.model';

@Injectable({
  providedIn: 'root'
})
export class RegularizationService {
  private apiUrl = 'http://localhost:5000/api/regularization';

  constructor(private http: HttpClient) {}

  // Apply for regularization
  applyRegularization(data: RegularizationRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/apply`, data);
  }

  // Get employee's regularization requests
  getEmployeeRegularizations(employeeId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/employee/${employeeId}`);
  }

  // Cancel regularization request
  cancelRegularization(id: number, employeeId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/cancel/${id}`, {
      body: { employeeId }
    });
  }

  // Get all regularization requests (HR only)
  getAllRegularizations(): Observable<any> {
    return this.http.get(`${this.apiUrl}/all`);
  }

  // Update regularization status (HR only)
  updateRegularizationStatus(id: number, status: string, approvedBy: string, hrRemarks?: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/status/${id}`, {
      status,
      approvedBy,
      hrRemarks
    });
  }
}