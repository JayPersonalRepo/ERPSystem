import { Component, OnInit } from '@angular/core';
import { DataService } from '../../../core/services/data.service';
import { ExportService } from '../../../core/services/export.service';
import { Customer } from '../../../core/models/erp.models';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-customer-list',
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.scss']
})
export class CustomerListComponent implements OnInit {
  customers: Customer[] = [];
  filteredCustomers: Customer[] = [];
  
  currentPage = 1;
  pageSize = 5;
  searchTerm = '';
  statusFilter = '';

  isModalOpen = false;
  isEditMode = false;
  customerForm!: FormGroup;
  currentCustomer: Customer | null = null;
  // Sort State
  sortColumn: keyof Customer | '' = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(
    private dataService: DataService, 
    private exportService: ExportService,
    private fb: FormBuilder
  ) {}

  ngOnInit() {
    this.dataService.getCustomers().subscribe(data => {
      this.customers = data;
      this.applyFilters();
    });

    this.customerForm = this.fb.group({
      name: ['', Validators.required],
      company: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      status: ['Active', Validators.required],
      totalSpend: [0, Validators.min(0)]
    });
  }

  applyFilters() {
    this.filteredCustomers = this.customers.filter(c => {
      const searchStr = this.searchTerm.toLowerCase();
      const matchSearch = Object.values(c).some(val => 
        val !== null && val !== undefined && val.toString().toLowerCase().includes(searchStr)
      );
      const matchStatus = this.statusFilter ? c.status === this.statusFilter : true;
      return matchSearch && matchStatus;
    });

    if (this.sortColumn) {
      this.filteredCustomers.sort((a, b) => {
        const valA = a[this.sortColumn as keyof Customer];
        const valB = b[this.sortColumn as keyof Customer];
        if (valA! < valB!) return this.sortDirection === 'asc' ? -1 : 1;
        if (valA! > valB!) return this.sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    this.currentPage = 1;
  }

  sortTable(column: keyof Customer) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  exportToExcel() {
    this.exportService.exportAsExcelFile(this.filteredCustomers, 'CustomersData');
  }

  get paginatedCustomers() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredCustomers.slice(start, start + this.pageSize);
  }

  onPageChange(page: number) {
    this.currentPage = page;
  }

  openAddModal() {
    this.isEditMode = false;
    this.currentCustomer = null;
    this.customerForm.reset({ status: 'Active', totalSpend: 0 });
    this.isModalOpen = true;
  }

  openEditModal(cust: Customer) {
    this.isEditMode = true;
    this.currentCustomer = cust;
    this.customerForm.patchValue(cust);
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  saveCustomer() {
    if (this.customerForm.invalid) return;

    const val = this.customerForm.value;
    if (this.isEditMode && this.currentCustomer) {
      this.dataService.updateCustomer({ ...this.currentCustomer, ...val });
    } else {
      this.dataService.addCustomer({ id: '', ...val });
    }
    this.closeModal();
  }

  deleteCustomer(id: string) {
    if (confirm('Are you sure you want to remove this customer?')) {
      this.dataService.deleteCustomer(id);
    }
  }
}
