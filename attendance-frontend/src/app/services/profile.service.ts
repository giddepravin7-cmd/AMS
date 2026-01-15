// services/profile.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface EmployeeProfile {
  id?: number;
  employeeId: number;
  
  // Personal Information
  dateOfBirth?: string;
  gender?: string;
  maritalStatus?: string;
  bloodGroup?: string;
  
  // Contact Information
  phoneNumber?: string;
  alternatePhoneNumber?: string;
  emergencyContactName?: string;
  emergencyContactNumber?: string;
  emergencyContactRelation?: string;
  
  // Address Information
  currentAddress?: string;
  currentCity?: string;
  currentState?: string;
  currentPincode?: string;
  permanentAddress?: string;
  permanentCity?: string;
  permanentState?: string;
  permanentPincode?: string;
  
  // Professional Information
  employeeCode?: string;
  designation?: string;
  department?: string;
  dateOfJoining?: string;
  reportingManagerName?: string;
  
  // Bank Details
  bankName?: string;
  bankAccountNumber?: string;
  ifscCode?: string;
  panNumber?: string;
  
  // Identification
  aadharNumber?: string;
  passportNumber?: string;
  
  // Education
  highestQualification?: string;
  university?: string;
  yearOfPassing?: number;
  
  // Additional Information
  skills?: string[];
  languages?: string[];
  hobbies?: string;
  
  // Profile Status
  profileCompletion?: number;
  isProfileComplete?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private apiUrl = `${environment.apiUrl}/profile`;

  constructor(private http: HttpClient) {}

  getProfile(employeeId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${employeeId}`);
  }

  updateProfile(employeeId: string, profileData: Partial<EmployeeProfile>): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${employeeId}`, profileData);
  }

  updatePersonalInfo(employeeId: string, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${employeeId}/personal`, data);
  }

  updateContactInfo(employeeId: string, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${employeeId}/contact`, data);
  }

  updateAddress(employeeId: string, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${employeeId}/address`, data);
  }

  updateProfessionalInfo(employeeId: string, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${employeeId}/professional`, data);
  }

  updateBankDetails(employeeId: string, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${employeeId}/bank`, data);
  }

  updateEducation(employeeId: string, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${employeeId}/education`, data);
  }

  updateAdditionalInfo(employeeId: string, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${employeeId}/additional`, data);
  }

  getAllProfiles(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }
}