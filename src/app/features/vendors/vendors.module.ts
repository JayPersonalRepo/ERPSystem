import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { VendorsRoutingModule } from './vendors-routing.module';
import { VendorListComponent } from './vendor-list/vendor-list.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [VendorListComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    VendorsRoutingModule,
    SharedModule
  ]
})
export class VendorsModule { }
