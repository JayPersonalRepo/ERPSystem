import { Component, OnInit } from '@angular/core';
import { DataService } from '../../../core/services/data.service';
import { ExportService } from '../../../core/services/export.service';
import { Invoice, Customer } from '../../../core/models/erp.models';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-invoice-list',
  templateUrl: './invoice-list.component.html',
  styleUrls: ['./invoice-list.component.scss']
})
export class InvoiceListComponent implements OnInit {
  invoices: Invoice[] = [];
  customers: Customer[] = [];
  filteredInvoices: Invoice[] = [];
  
  currentPage = 1;
  pageSize = 5;
  searchTerm = '';
  statusFilter = '';

  isModalOpen = false;
  isEditMode = false;
  invoiceForm!: FormGroup;
  currentInvoice: Invoice | null = null;
  // Sort State
  sortColumn: keyof Invoice | '' = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(
    private dataService: DataService, 
    private exportService: ExportService,
    private fb: FormBuilder
  ) {}

  ngOnInit() {
    this.dataService.getInvoices().subscribe(data => {
      this.invoices = data;
      this.applyFilters();
    });

    this.dataService.getCustomers().subscribe(data => {
      this.customers = data;
    });

    this.invoiceForm = this.fb.group({
      customerId: ['', Validators.required],
      orderId: ['', Validators.required],
      issueDate: ['', Validators.required],
      dueDate: ['', Validators.required],
      amount: [0, [Validators.required, Validators.min(0)]],
      status: ['Unpaid', Validators.required]
    });
  }

  applyFilters() {
    this.filteredInvoices = this.invoices.filter(inv => {
      const searchStr = this.searchTerm.toLowerCase();
      const matchSearch = Object.values(inv).some(val => 
        val !== null && val !== undefined && val.toString().toLowerCase().includes(searchStr)
      );
      const matchStatus = this.statusFilter ? inv.status === this.statusFilter : true;
      return matchSearch && matchStatus;
    });

    if (this.sortColumn) {
      this.filteredInvoices.sort((a, b) => {
        const valA = a[this.sortColumn as keyof Invoice];
        const valB = b[this.sortColumn as keyof Invoice];
        if (valA! < valB!) return this.sortDirection === 'asc' ? -1 : 1;
        if (valA! > valB!) return this.sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    this.currentPage = 1;
  }

  sortTable(column: keyof Invoice) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  exportToExcel() {
    this.exportService.exportAsExcelFile(this.filteredInvoices, 'InvoicesData');
  }

  get paginatedInvoices() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredInvoices.slice(start, start + this.pageSize);
  }

  onPageChange(page: number) {
    this.currentPage = page;
  }

  openAddModal() {
    this.isEditMode = false;
    this.currentInvoice = null;
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);
    
    this.invoiceForm.reset({ 
      status: 'Unpaid', 
      amount: 0, 
      issueDate: today.toISOString().split('T')[0],
      dueDate: nextWeek.toISOString().split('T')[0]
    });
    this.isModalOpen = true;
  }

  openEditModal(inv: Invoice) {
    this.isEditMode = true;
    this.currentInvoice = inv;
    this.invoiceForm.patchValue(inv);
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  saveInvoice() {
    if (this.invoiceForm.invalid) return;

    const val = this.invoiceForm.value;
    const customer = this.customers.find(c => c.id === val.customerId);
    const customerName = customer ? customer.name : 'Unknown';

    if (this.isEditMode && this.currentInvoice) {
      this.dataService.updateInvoice({ ...this.currentInvoice, ...val, customerName });
    } else {
      this.dataService.addInvoice({ id: '', customerName, ...val });
    }
    this.closeModal();
  }

  deleteInvoice(id: string) {
    if (confirm('Are you sure you want to delete this invoice?')) {
      this.dataService.deleteInvoice(id);
    }
  }

  markAsPaid(id: string) {
    const inv = this.invoices.find(i => i.id === id);
    if(inv && inv.status !== 'Paid') {
      this.dataService.updateInvoice({...inv, status: 'Paid'});
    }
  }
}
