import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from './components/card/card.component';
import { ModalComponent } from './components/modal/modal.component';
import { PaginationComponent } from './components/pagination/pagination.component';

@NgModule({
  declarations: [
    CardComponent,
    ModalComponent,
    PaginationComponent
  ],
  imports: [
    CommonModule
  ],
  exports: [
    CardComponent,
    ModalComponent,
    PaginationComponent
  ]
})
export class SharedModule { }
