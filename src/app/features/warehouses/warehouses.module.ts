import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { WarehousesRoutingModule } from './warehouses-routing.module';
import { WarehouseListComponent } from './warehouse-list/warehouse-list.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [WarehouseListComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    WarehousesRoutingModule,
    SharedModule
  ]
})
export class WarehousesModule { }
