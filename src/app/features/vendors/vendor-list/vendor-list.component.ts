import { Component, OnInit } from '@angular/core';
import { DataService } from '../../../core/services/data.service';
import { ExportService } from '../../../core/services/export.service';
import { Vendor } from '../../../core/models/erp.models';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-vendor-list',
  templateUrl: './vendor-list.component.html',
  styleUrls: ['./vendor-list.component.scss']
})
export class VendorListComponent implements OnInit {
  vendors: Vendor[] = [];
  filteredVendors: Vendor[] = [];
  
  currentPage = 1;
  pageSize = 5;
  searchTerm = '';
  statusFilter = '';

  isModalOpen = false;
  isEditMode = false;
  vendorForm!: FormGroup;
  currentVendor: Vendor | null = null;
  // Sort State
  sortColumn: keyof Vendor | '' = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(
    private dataService: DataService, 
    private exportService: ExportService,
    private fb: FormBuilder
  ) {}

  ngOnInit() {
    this.dataService.getVendors().subscribe(data => {
      this.vendors = data;
      this.applyFilters();
    });

    this.vendorForm = this.fb.group({
      name: ['', Validators.required],
      contactPerson: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      performanceScore: [100, [Validators.min(0), Validators.max(100)]],
      status: ['Active', Validators.required]
    });
  }

  applyFilters() {
    this.filteredVendors = this.vendors.filter(v => {
      const searchStr = this.searchTerm.toLowerCase();
      const matchSearch = Object.values(v).some(val => 
        val !== null && val !== undefined && val.toString().toLowerCase().includes(searchStr)
      );
      const matchStatus = this.statusFilter ? v.status === this.statusFilter : true;
      return matchSearch && matchStatus;
    });

    if (this.sortColumn) {
      this.filteredVendors.sort((a, b) => {
        const valA = a[this.sortColumn as keyof Vendor];
        const valB = b[this.sortColumn as keyof Vendor];
        if (valA! < valB!) return this.sortDirection === 'asc' ? -1 : 1;
        if (valA! > valB!) return this.sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    this.currentPage = 1;
  }

  sortTable(column: keyof Vendor) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  exportToExcel() {
    this.exportService.exportAsExcelFile(this.filteredVendors, 'VendorsData');
  }

  get paginatedVendors() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredVendors.slice(start, start + this.pageSize);
  }

  onPageChange(page: number) {
    this.currentPage = page;
  }

  openAddModal() {
    this.isEditMode = false;
    this.currentVendor = null;
    this.vendorForm.reset({ status: 'Active', performanceScore: 100 });
    this.isModalOpen = true;
  }

  openEditModal(vendor: Vendor) {
    this.isEditMode = true;
    this.currentVendor = vendor;
    this.vendorForm.patchValue(vendor);
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  saveVendor() {
    if (this.vendorForm.invalid) return;

    const val = this.vendorForm.value;
    if (this.isEditMode && this.currentVendor) {
      this.dataService.updateVendor({ ...this.currentVendor, ...val });
    } else {
      this.dataService.addVendor({ id: '', ...val });
    }
    this.closeModal();
  }

  deleteVendor(id: string) {
    if (confirm('Are you sure you want to remove this vendor?')) {
      this.dataService.deleteVendor(id);
    }
  }
}
