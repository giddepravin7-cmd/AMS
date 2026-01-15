import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';  // ADD THIS
import { EmployeeProfileComponent } from './employee-profile/employee-profile.component';



@NgModule({
  declarations: [
    EmployeeProfileComponent
  ],
  imports: [
    CommonModule,
    FormsModule  // ADD THIS
  ],
  exports: [
    EmployeeProfileComponent  // ADD THIS - Export the component
  ]
})
export class EmpprofileModule { }
