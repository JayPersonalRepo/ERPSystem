import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { FinanceRoutingModule } from './finance-routing.module';
import { InvoiceListComponent } from './invoice-list/invoice-list.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [InvoiceListComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    FinanceRoutingModule,
    SharedModule
  ]
})
export class FinanceModule { }
