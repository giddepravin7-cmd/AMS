// employee-profile/employee-profile.component.ts
import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ProfileService, EmployeeProfile } from '../../services/profile.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-employee-profile',
  templateUrl: './employee-profile.component.html',
  styleUrls: ['./employee-profile.component.css']
})
export class EmployeeProfileComponent implements OnInit {
  currentUser: User | null = null;
  profile: EmployeeProfile | null = null;
  profileCompletion: number = 0;
  
  activeTab: 'personal' | 'contact' | 'address' | 'professional' | 'bank' | 'education' | 'additional' = 'personal';
  
  loading = false;
  message = '';
  messageType: 'success' | 'error' | 'warning' | '' = '';
  
  // Personal Information Form
  personalForm = {
    dateOfBirth: '',
    gender: '',
    maritalStatus: '',
    bloodGroup: ''
  };
  
  // Contact Information Form
  contactForm = {
    phoneNumber: '',
    alternatePhoneNumber: '',
    emergencyContactName: '',
    emergencyContactNumber: '',
    emergencyContactRelation: ''
  };
  
  // Address Information Form
  addressForm = {
    currentAddress: '',
    currentCity: '',
    currentState: '',
    currentPincode: '',
    permanentAddress: '',
    permanentCity: '',
    permanentState: '',
    permanentPincode: '',
    sameAsCurrent: false
  };
  
  // Professional Information Form
  professionalForm = {
    employeeCode: '',
    designation: '',
    department: '',
    dateOfJoining: '',
    reportingManagerName: ''
  };
  
  // Bank Details Form
  bankForm = {
    bankName: '',
    bankAccountNumber: '',
    ifscCode: '',
    panNumber: '',
    aadharNumber: '',
    passportNumber: ''
  };
  
  // Education Form
  educationForm = {
    highestQualification: '',
    university: '',
    yearOfPassing: null as number | null
  };
  
  // Additional Information Form
  additionalForm = {
    skills: [] as string[],
    languages: [] as string[],
    hobbies: '',
    newSkill: '',
    newLanguage: ''
  };

  constructor(
    private authService: AuthService,
    private profileService: ProfileService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUserValue;
    if (this.currentUser) {
      this.loadProfile();
    }
  }

  loadProfile(): void {
    if (!this.currentUser) return;
    
    this.loading = true;
    const employeeId = String(this.currentUser.id);
    
    this.profileService.getProfile(employeeId).subscribe({
      next: (response) => {
        if (response.success) {
          this.profile = response.data.profile;
          this.profileCompletion = this.profile?.profileCompletion || 0;
          this.populateForms();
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

  populateForms(): void {
    if (!this.profile) return;
    
    // Personal
    this.personalForm = {
      dateOfBirth: this.profile.dateOfBirth || '',
      gender: this.profile.gender || '',
      maritalStatus: this.profile.maritalStatus || '',
      bloodGroup: this.profile.bloodGroup || ''
    };
    
    // Contact
    this.contactForm = {
      phoneNumber: this.profile.phoneNumber || '',
      alternatePhoneNumber: this.profile.alternatePhoneNumber || '',
      emergencyContactName: this.profile.emergencyContactName || '',
      emergencyContactNumber: this.profile.emergencyContactNumber || '',
      emergencyContactRelation: this.profile.emergencyContactRelation || ''
    };
    
    // Address
    this.addressForm = {
      currentAddress: this.profile.currentAddress || '',
      currentCity: this.profile.currentCity || '',
      currentState: this.profile.currentState || '',
      currentPincode: this.profile.currentPincode || '',
      permanentAddress: this.profile.permanentAddress || '',
      permanentCity: this.profile.permanentCity || '',
      permanentState: this.profile.permanentState || '',
      permanentPincode: this.profile.permanentPincode || '',
      sameAsCurrent: false
    };
    
    // Professional
    this.professionalForm = {
      employeeCode: this.profile.employeeCode || '',
      designation: this.profile.designation || '',
      department: this.profile.department || '',
      dateOfJoining: this.profile.dateOfJoining || '',
      reportingManagerName: this.profile.reportingManagerName || ''
    };
    
    // Bank
    this.bankForm = {
      bankName: this.profile.bankName || '',
      bankAccountNumber: this.profile.bankAccountNumber || '',
      ifscCode: this.profile.ifscCode || '',
      panNumber: this.profile.panNumber || '',
      aadharNumber: this.profile.aadharNumber || '',
      passportNumber: this.profile.passportNumber || ''
    };
    
    // Education
    this.educationForm = {
      highestQualification: this.profile.highestQualification || '',
      university: this.profile.university || '',
      yearOfPassing: this.profile.yearOfPassing || null
    };
    
    // Additional
    this.additionalForm = {
      skills: this.profile.skills || [],
      languages: this.profile.languages || [],
      hobbies: this.profile.hobbies || '',
      newSkill: '',
      newLanguage: ''
    };
  }

  // Personal Information
  onSubmitPersonal(): void {
    this.loading = true;
    const employeeId = String(this.currentUser?.id);
    
    this.profileService.updatePersonalInfo(employeeId, this.personalForm).subscribe({
      next: (response) => {
        if (response.success) {
          this.showMessage('Personal information updated successfully', 'success');
          this.loadProfile();
        }
        this.loading = false;
      },
      error: (error) => {
        this.showMessage('Failed to update personal information', 'error');
        this.loading = false;
      }
    });
  }

  // Contact Information
  onSubmitContact(): void {
    this.loading = true;
    const employeeId = String(this.currentUser?.id);
    
    this.profileService.updateContactInfo(employeeId, this.contactForm).subscribe({
      next: (response) => {
        if (response.success) {
          this.showMessage('Contact information updated successfully', 'success');
          this.loadProfile();
        }
        this.loading = false;
      },
      error: (error) => {
        this.showMessage('Failed to update contact information', 'error');
        this.loading = false;
      }
    });
  }

  // Address Information
  onSubmitAddress(): void {
    this.loading = true;
    const employeeId = String(this.currentUser?.id);
    
    this.profileService.updateAddress(employeeId, this.addressForm).subscribe({
      next: (response) => {
        if (response.success) {
          this.showMessage('Address information updated successfully', 'success');
          this.loadProfile();
        }
        this.loading = false;
      },
      error: (error) => {
        this.showMessage('Failed to update address information', 'error');
        this.loading = false;
      }
    });
  }

  copyCurrentToPermanent(): void {
    this.addressForm.permanentAddress = this.addressForm.currentAddress;
    this.addressForm.permanentCity = this.addressForm.currentCity;
    this.addressForm.permanentState = this.addressForm.currentState;
    this.addressForm.permanentPincode = this.addressForm.currentPincode;
  }

  // Professional Information
  onSubmitProfessional(): void {
    this.loading = true;
    const employeeId = String(this.currentUser?.id);
    
    this.profileService.updateProfessionalInfo(employeeId, this.professionalForm).subscribe({
      next: (response) => {
        if (response.success) {
          this.showMessage('Professional information updated successfully', 'success');
          this.loadProfile();
        }
        this.loading = false;
      },
      error: (error) => {
        this.showMessage('Failed to update professional information', 'error');
        this.loading = false;
      }
    });
  }

  // Bank Details
  onSubmitBank(): void {
    this.loading = true;
    const employeeId = String(this.currentUser?.id);
    
    this.profileService.updateBankDetails(employeeId, this.bankForm).subscribe({
      next: (response) => {
        if (response.success) {
          this.showMessage('Bank details updated successfully', 'success');
          this.loadProfile();
        }
        this.loading = false;
      },
      error: (error) => {
        this.showMessage('Failed to update bank details', 'error');
        this.loading = false;
      }
    });
  }

  // Education
  onSubmitEducation(): void {
    this.loading = true;
    const employeeId = String(this.currentUser?.id);
    
    this.profileService.updateEducation(employeeId, this.educationForm).subscribe({
      next: (response) => {
        if (response.success) {
          this.showMessage('Education information updated successfully', 'success');
          this.loadProfile();
        }
        this.loading = false;
      },
      error: (error) => {
        this.showMessage('Failed to update education information', 'error');
        this.loading = false;
      }
    });
  }

  // Additional Information
  addSkill(): void {
    if (this.additionalForm.newSkill.trim()) {
      this.additionalForm.skills.push(this.additionalForm.newSkill.trim());
      this.additionalForm.newSkill = '';
    }
  }

  removeSkill(index: number): void {
    this.additionalForm.skills.splice(index, 1);
  }

  addLanguage(): void {
    if (this.additionalForm.newLanguage.trim()) {
      this.additionalForm.languages.push(this.additionalForm.newLanguage.trim());
      this.additionalForm.newLanguage = '';
    }
  }

  removeLanguage(index: number): void {
    this.additionalForm.languages.splice(index, 1);
  }

  onSubmitAdditional(): void {
    this.loading = true;
    const employeeId = String(this.currentUser?.id);
    
    const data = {
      skills: this.additionalForm.skills,
      languages: this.additionalForm.languages,
      hobbies: this.additionalForm.hobbies
    };
    
    this.profileService.updateAdditionalInfo(employeeId, data).subscribe({
      next: (response) => {
        if (response.success) {
          this.showMessage('Additional information updated successfully', 'success');
          this.loadProfile();
        }
        this.loading = false;
      },
      error: (error) => {
        this.showMessage('Failed to update additional information', 'error');
        this.loading = false;
      }
    });
  }

  // Utility Methods
  setActiveTab(tab: 'personal' | 'contact' | 'address' | 'professional' | 'bank' | 'education' | 'additional'): void {
    this.activeTab = tab;
  }

  showMessage(text: string, type: 'success' | 'error' | 'warning'): void {
    this.message = text;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
      this.messageType = '';
    }, 5000);
  }

  getCompletionColor(): string {
    if (this.profileCompletion >= 80) return '#4caf50';
    if (this.profileCompletion >= 50) return '#ff9800';
    return '#f44336';
  }
}