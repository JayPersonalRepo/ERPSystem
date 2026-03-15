import { Component, OnInit } from '@angular/core';
import { DataService } from '../../../core/services/data.service';
import { ExportService } from '../../../core/services/export.service';
import { Product } from '../../../core/models/erp.models';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-inventory-list',
  templateUrl: './inventory-list.component.html',
  styleUrls: ['./inventory-list.component.scss']
})
export class InventoryListComponent implements OnInit {
  inventory: Product[] = [];
  filteredInventory: Product[] = [];
  
  currentPage = 1;
  pageSize = 5;
  searchTerm = '';
  statusFilter = '';

  isModalOpen = false;
  inventoryForm!: FormGroup;
  selectedProduct: Product | null = null;
  // Sort State
  sortColumn: keyof Product | '' = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(
    private dataService: DataService, 
    private exportService: ExportService,
    private fb: FormBuilder
  ) {}

  ngOnInit() {
    this.dataService.getProducts().subscribe(data => {
      this.inventory = data;
      this.applyFilters();
    });

    this.inventoryForm = this.fb.group({
      stockAdjustment: [0, Validators.required],
      reason: ['Restock', Validators.required]
    });
  }

  applyFilters() {
    this.filteredInventory = this.inventory.filter(p => {
      const searchStr = this.searchTerm.toLowerCase();
      const matchSearch = Object.values(p).some(val => 
        val !== null && val !== undefined && val.toString().toLowerCase().includes(searchStr)
      );
      const matchStatus = this.statusFilter ? p.status === this.statusFilter : true;
      return matchSearch && matchStatus;
    });

    if (this.sortColumn) {
      this.filteredInventory.sort((a, b) => {
        const valA = a[this.sortColumn as keyof Product];
        const valB = b[this.sortColumn as keyof Product];
        if (valA! < valB!) return this.sortDirection === 'asc' ? -1 : 1;
        if (valA! > valB!) return this.sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    this.currentPage = 1;
  }

  sortTable(column: keyof Product) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  exportToExcel() {
    this.exportService.exportAsExcelFile(this.filteredInventory, 'InventoryData');
  }

  get paginatedInventory() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredInventory.slice(start, start + this.pageSize);
  }

  onPageChange(page: number) {
    this.currentPage = page;
  }

  openAdjustModal(prod: Product) {
    this.selectedProduct = prod;
    this.inventoryForm.reset({ stockAdjustment: 0, reason: 'Restock' });
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  saveAdjustment() {
    if (this.inventoryForm.invalid || !this.selectedProduct) return;

    const val = this.inventoryForm.value;
    const newStock = this.selectedProduct.stock + val.stockAdjustment;
    
    // Prevent negative stock visually
    const finalStock = newStock < 0 ? 0 : newStock;

    let newStatus = 'In Stock';
    if(finalStock === 0) newStatus = 'Out of Stock';
    else if(finalStock < 10) newStatus = 'Low Stock';

    this.dataService.updateProduct({ 
      ...this.selectedProduct, 
      stock: finalStock,
      status: newStatus as any
    });

    this.closeModal();
  }
}
