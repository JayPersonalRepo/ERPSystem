import { Component, OnInit } from '@angular/core';
import { DataService } from '../../../core/services/data.service';
import { ExportService } from '../../../core/services/export.service';
import { Product } from '../../../core/models/erp.models';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  
  currentPage = 1;
  pageSize = 5;
  searchTerm = '';
  categoryFilter = '';

  categories = ['Electronics', 'Accessories', 'Furniture', 'Software', 'Office Supplies'];

  isModalOpen = false;
  isEditMode = false;
  productForm!: FormGroup;
  currentProduct: Product | null = null;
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
      this.products = data;
      this.applyFilters();
    });

    this.productForm = this.fb.group({
      name: ['', Validators.required],
      sku: ['', Validators.required],
      category: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      status: ['In Stock', Validators.required]
    });
  }

  applyFilters() {
    this.filteredProducts = this.products.filter(p => {
      const searchStr = this.searchTerm.toLowerCase();
      const matchSearch = Object.values(p).some(val => 
        val !== null && val !== undefined && val.toString().toLowerCase().includes(searchStr)
      );
      const matchCat = this.categoryFilter ? p.category === this.categoryFilter : true;
      return matchSearch && matchCat;
    });

    if (this.sortColumn) {
      this.filteredProducts.sort((a, b) => {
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
    this.exportService.exportAsExcelFile(this.filteredProducts, 'ProductsData');
  }

  get paginatedProducts() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredProducts.slice(start, start + this.pageSize);
  }

  onPageChange(page: number) {
    this.currentPage = page;
  }

  openAddModal() {
    this.isEditMode = false;
    this.currentProduct = null;
    this.productForm.reset({ status: 'In Stock', price: 0, stock: 0 });
    this.isModalOpen = true;
  }

  openEditModal(prod: Product) {
    this.isEditMode = true;
    this.currentProduct = prod;
    this.productForm.patchValue(prod);
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  saveProduct() {
    if (this.productForm.invalid) return;

    const val = this.productForm.value;
    // Auto-update status based on stock if necessary
    if(val.stock === 0) val.status = 'Out of Stock';
    else if(val.stock < 10 && val.stock > 0) val.status = 'Low Stock';
    else val.status = 'In Stock';

    if (this.isEditMode && this.currentProduct) {
      this.dataService.updateProduct({ ...this.currentProduct, ...val });
    } else {
      this.dataService.addProduct({ id: '', ...val });
    }
    this.closeModal();
  }

  deleteProduct(id: string) {
    if (confirm('Are you sure you want to remove this product?')) {
      this.dataService.deleteProduct(id);
    }
  }
}
