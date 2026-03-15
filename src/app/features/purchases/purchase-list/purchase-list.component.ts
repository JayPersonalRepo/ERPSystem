import { Component, OnInit } from '@angular/core';
import { DataService } from '../../../core/services/data.service';
import { ExportService } from '../../../core/services/export.service';
import { PurchaseOrder, Vendor } from '../../../core/models/erp.models';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-purchase-list',
  templateUrl: './purchase-list.component.html',
  styleUrls: ['./purchase-list.component.scss']
})
export class PurchaseListComponent implements OnInit {
  purchases: PurchaseOrder[] = [];
  vendors: Vendor[] = [];
  filteredPurchases: PurchaseOrder[] = [];
  
  currentPage = 1;
  pageSize = 5;
  searchTerm = '';
  statusFilter = '';

  isModalOpen = false;
  isEditMode = false;
  purchaseForm!: FormGroup;
  currentPurchase: PurchaseOrder | null = null;
  // Sort State
  sortColumn: keyof PurchaseOrder | '' = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(
    private dataService: DataService, 
    private exportService: ExportService,
    private fb: FormBuilder
  ) {}

  ngOnInit() {
    this.dataService.getPurchases().subscribe(data => {
      this.purchases = data;
      this.applyFilters();
    });

    this.dataService.getVendors().subscribe(data => {
      this.vendors = data;
    });

    this.purchaseForm = this.fb.group({
      vendorName: ['', Validators.required],
      date: ['', Validators.required],
      amount: [0, [Validators.required, Validators.min(0)]],
      status: ['Draft', Validators.required]
    });
  }

  applyFilters() {
    this.filteredPurchases = this.purchases.filter(p => {
      const searchStr = this.searchTerm.toLowerCase();
      const matchSearch = Object.values(p).some(val => 
        val !== null && val !== undefined && val.toString().toLowerCase().includes(searchStr)
      );
      const matchStatus = this.statusFilter ? p.status === this.statusFilter : true;
      return matchSearch && matchStatus;
    });

    if (this.sortColumn) {
      this.filteredPurchases.sort((a, b) => {
        const valA = a[this.sortColumn as keyof PurchaseOrder];
        const valB = b[this.sortColumn as keyof PurchaseOrder];
        if (valA! < valB!) return this.sortDirection === 'asc' ? -1 : 1;
        if (valA! > valB!) return this.sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    this.currentPage = 1;
  }

  sortTable(column: keyof PurchaseOrder) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  exportToExcel() {
    this.exportService.exportAsExcelFile(this.filteredPurchases, 'PurchasesData');
  }

  get paginatedPurchases() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredPurchases.slice(start, start + this.pageSize);
  }

  onPageChange(page: number) {
    this.currentPage = page;
  }

  openAddModal() {
    this.isEditMode = false;
    this.currentPurchase = null;
    this.purchaseForm.reset({ status: 'Draft', amount: 0, date: new Date().toISOString().split('T')[0] });
    this.isModalOpen = true;
  }

  openEditModal(po: PurchaseOrder) {
    this.isEditMode = true;
    this.currentPurchase = po;
    this.purchaseForm.patchValue(po);
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  savePurchase() {
    if (this.purchaseForm.invalid) return;

    const val = this.purchaseForm.value;

    if (this.isEditMode && this.currentPurchase) {
      this.dataService.updatePurchase({ ...this.currentPurchase, ...val });
    } else {
      this.dataService.addPurchase({ id: '', ...val });
    }
    this.closeModal();
  }

  deletePurchase(id: string) {
    if (confirm('Are you sure you want to delete this purchase order?')) {
      this.dataService.deletePurchase(id);
    }
  }
}
