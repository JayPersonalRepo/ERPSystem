import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { PurchasesRoutingModule } from './purchases-routing.module';
import { PurchaseListComponent } from './purchase-list/purchase-list.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [PurchaseListComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    PurchasesRoutingModule,
    SharedModule
  ]
})
export class PurchasesModule { }
