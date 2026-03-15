import { Component, OnInit } from '@angular/core';
import { DataService } from '../../../core/services/data.service';
import { ExportService } from '../../../core/services/export.service';
import { Warehouse } from '../../../core/models/erp.models';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-warehouse-list',
  templateUrl: './warehouse-list.component.html',
  styleUrls: ['./warehouse-list.component.scss']
})
export class WarehouseListComponent implements OnInit {
  warehouses: Warehouse[] = [];
  filteredWarehouses: Warehouse[] = [];
  
  currentPage = 1;
  pageSize = 5;
  searchTerm = '';
  statusFilter = '';

  isModalOpen = false;
  isEditMode = false;
  warehouseForm!: FormGroup;
  currentWarehouse: Warehouse | null = null;
  // Sort State
  sortColumn: keyof Warehouse | '' = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(
    private dataService: DataService, 
    private exportService: ExportService,
    private fb: FormBuilder
  ) {}

  ngOnInit() {
    this.dataService.getWarehouses().subscribe(data => {
      this.warehouses = data;
      this.applyFilters();
    });

    this.warehouseForm = this.fb.group({
      name: ['', Validators.required],
      location: ['', Validators.required],
      capacity: [1000, [Validators.required, Validators.min(0)]],
      utilization: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
      status: ['Active', Validators.required]
    });
  }

  applyFilters() {
    this.filteredWarehouses = this.warehouses.filter(w => {
      const searchStr = this.searchTerm.toLowerCase();
      const matchSearch = Object.values(w).some(val => 
        val !== null && val !== undefined && val.toString().toLowerCase().includes(searchStr)
      );
      const matchStatus = this.statusFilter ? w.status === this.statusFilter : true;
      return matchSearch && matchStatus;
    });

    if (this.sortColumn) {
      this.filteredWarehouses.sort((a, b) => {
        const valA = a[this.sortColumn as keyof Warehouse];
        const valB = b[this.sortColumn as keyof Warehouse];
        if (valA! < valB!) return this.sortDirection === 'asc' ? -1 : 1;
        if (valA! > valB!) return this.sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    this.currentPage = 1;
  }

  sortTable(column: keyof Warehouse) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  exportToExcel() {
    this.exportService.exportAsExcelFile(this.filteredWarehouses, 'WarehousesData');
  }

  get paginatedWarehouses() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredWarehouses.slice(start, start + this.pageSize);
  }

  onPageChange(page: number) {
    this.currentPage = page;
  }

  openAddModal() {
    this.isEditMode = false;
    this.currentWarehouse = null;
    this.warehouseForm.reset({ status: 'Active', capacity: 1000, utilization: 0 });
    this.isModalOpen = true;
  }

  openEditModal(warehouse: Warehouse) {
    this.isEditMode = true;
    this.currentWarehouse = warehouse;
    this.warehouseForm.patchValue(warehouse);
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  saveWarehouse() {
    if (this.warehouseForm.invalid) return;

    const val = this.warehouseForm.value;

    if (this.isEditMode && this.currentWarehouse) {
      this.dataService.updateWarehouse({ ...this.currentWarehouse, ...val });
    } else {
      this.dataService.addWarehouse({ id: '', ...val });
    }
    this.closeModal();
  }

  deleteWarehouse(id: string) {
    if (confirm('Are you sure you want to shut down this warehouse?')) {
      this.dataService.deleteWarehouse(id);
    }
  }
}
