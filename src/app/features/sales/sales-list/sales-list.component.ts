import { Component, OnInit } from '@angular/core';
import { DataService } from '../../../core/services/data.service';
import { ExportService } from '../../../core/services/export.service';
import { SaleRecord, Customer } from '../../../core/models/erp.models';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-sales-list',
  templateUrl: './sales-list.component.html',
  styleUrls: ['./sales-list.component.scss']
})
export class SalesListComponent implements OnInit {
  sales: SaleRecord[] = [];
  customers: Customer[] = [];
  filteredSales: SaleRecord[] = [];
  
  currentPage = 1;
  pageSize = 5;
  searchTerm = '';
  statusFilter = '';

  isModalOpen = false;
  isEditMode = false;
  saleForm!: FormGroup;
  currentSale: SaleRecord | null = null;
  // Sort State
  sortColumn: keyof SaleRecord | '' = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(
    private dataService: DataService, 
    private exportService: ExportService,
    private fb: FormBuilder
  ) {}

  ngOnInit() {
    this.dataService.getSales().subscribe(data => {
      this.sales = data;
      this.applyFilters();
    });

    this.dataService.getCustomers().subscribe(data => {
      this.customers = data;
    });

    this.saleForm = this.fb.group({
      customerId: ['', Validators.required],
      date: ['', Validators.required],
      totalAmount: [0, [Validators.required, Validators.min(0)]],
      status: ['Completed', Validators.required]
    });
  }

  applyFilters() {
    this.filteredSales = this.sales.filter(s => {
      const searchStr = this.searchTerm.toLowerCase();
      const matchSearch = Object.values(s).some(val => 
        val !== null && val !== undefined && val.toString().toLowerCase().includes(searchStr)
      );
      const matchStatus = this.statusFilter ? s.status === this.statusFilter : true;
      return matchSearch && matchStatus;
    });

    if (this.sortColumn) {
      this.filteredSales.sort((a, b) => {
        const valA = a[this.sortColumn as keyof SaleRecord];
        const valB = b[this.sortColumn as keyof SaleRecord];
        if (valA! < valB!) return this.sortDirection === 'asc' ? -1 : 1;
        if (valA! > valB!) return this.sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    this.currentPage = 1;
  }

  sortTable(column: keyof SaleRecord) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  exportToExcel() {
    this.exportService.exportAsExcelFile(this.filteredSales, 'SalesData');
  }

  get paginatedSales() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredSales.slice(start, start + this.pageSize);
  }

  onPageChange(page: number) {
    this.currentPage = page;
  }

  openAddModal() {
    this.isEditMode = false;
    this.currentSale = null;
    this.saleForm.reset({ status: 'Completed', totalAmount: 0, date: new Date().toISOString().split('T')[0] });
    this.isModalOpen = true;
  }

  openEditModal(sale: SaleRecord) {
    this.isEditMode = true;
    this.currentSale = sale;
    this.saleForm.patchValue(sale);
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  saveSale() {
    if (this.saleForm.invalid) return;

    const val = this.saleForm.value;
    const customer = this.customers.find(c => c.id === val.customerId);
    const customerName = customer ? customer.name : 'Unknown';

    if (this.isEditMode && this.currentSale) {
      this.dataService.updateSale({ ...this.currentSale, ...val, customerName });
    } else {
      this.dataService.addSale({ id: '', customerName, ...val });
    }
    this.closeModal();
  }

  deleteSale(id: string) {
    if (confirm('Are you sure you want to delete this sales record?')) {
      this.dataService.deleteSale(id);
    }
  }
}
