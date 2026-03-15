import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { SalesRoutingModule } from './sales-routing.module';
import { SalesListComponent } from './sales-list/sales-list.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [SalesListComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    SalesRoutingModule,
    SharedModule
  ]
})
export class SalesModule { }
