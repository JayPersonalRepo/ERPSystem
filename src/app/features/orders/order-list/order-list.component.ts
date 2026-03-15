import { Component, OnInit } from '@angular/core';
import { DataService } from '../../../core/services/data.service';
import { ExportService } from '../../../core/services/export.service';
import { Order, Customer } from '../../../core/models/erp.models';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-order-list',
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.scss']
})
export class OrderListComponent implements OnInit {
  orders: Order[] = [];
  customers: Customer[] = [];
  filteredOrders: Order[] = [];
  
  currentPage = 1;
  pageSize = 5;
  searchTerm = '';
  statusFilter = '';

  isModalOpen = false;
  isEditMode = false;
  orderForm!: FormGroup;
  currentOrder: Order | null = null;
  // Sort State
  sortColumn: keyof Order | '' = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(
    private dataService: DataService, 
    private exportService: ExportService,
    private fb: FormBuilder
  ) {}

  ngOnInit() {
    this.dataService.getOrders().subscribe(data => {
      this.orders = data;
      this.applyFilters();
    });

    this.dataService.getCustomers().subscribe(data => {
      this.customers = data;
    });

    this.orderForm = this.fb.group({
      customerId: ['', Validators.required],
      date: ['', Validators.required],
      total: [0, [Validators.required, Validators.min(0)]],
      status: ['Pending', Validators.required]
    });
  }

  applyFilters() {
    this.filteredOrders = this.orders.filter(o => {
      const searchStr = this.searchTerm.toLowerCase();
      const matchSearch = Object.values(o).some(val => 
        val !== null && val !== undefined && val.toString().toLowerCase().includes(searchStr)
      );
      const matchStatus = this.statusFilter ? o.status === this.statusFilter : true;
      return matchSearch && matchStatus;
    });

    if (this.sortColumn) {
      this.filteredOrders.sort((a, b) => {
        const valA = a[this.sortColumn as keyof Order];
        const valB = b[this.sortColumn as keyof Order];
        if (valA! < valB!) return this.sortDirection === 'asc' ? -1 : 1;
        if (valA! > valB!) return this.sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    this.currentPage = 1;
  }

  sortTable(column: keyof Order) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  exportToExcel() {
    this.exportService.exportAsExcelFile(this.filteredOrders, 'OrdersData');
  }

  get paginatedOrders() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredOrders.slice(start, start + this.pageSize);
  }

  onPageChange(page: number) {
    this.currentPage = page;
  }

  openAddModal() {
    this.isEditMode = false;
    this.currentOrder = null;
    this.orderForm.reset({ status: 'Pending', total: 0, date: new Date().toISOString().split('T')[0] });
    this.isModalOpen = true;
  }

  openEditModal(order: Order) {
    this.isEditMode = true;
    this.currentOrder = order;
    this.orderForm.patchValue(order);
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  saveOrder() {
    if (this.orderForm.invalid) return;

    const val = this.orderForm.value;
    const customer = this.customers.find(c => c.id === val.customerId);
    const customerName = customer ? customer.name : 'Unknown';

    if (this.isEditMode && this.currentOrder) {
      this.dataService.updateOrder({ ...this.currentOrder, ...val, customerName });
    } else {
      this.dataService.addOrder({ id: '', customerName, ...val });
    }
    this.closeModal();
  }

  deleteOrder(id: string) {
    if (confirm('Are you sure you want to delete this order?')) {
      this.dataService.deleteOrder(id);
    }
  }
}
