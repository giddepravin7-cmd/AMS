import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { HrRoutingModule } from './hr-routing.module';
import { HrDashboardComponent } from './hr-dashboard/hr-dashboard.component';

@NgModule({
  declarations: [
    HrDashboardComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    HrRoutingModule
  ]
})
export class HrModule { }