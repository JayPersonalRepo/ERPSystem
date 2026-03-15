import { Component, OnInit } from '@angular/core';
import { DataService } from '../../../core/services/data.service';
import { ExportService } from '../../../core/services/export.service';
import { User, Role } from '../../../core/models/erp.models';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss']
})
export class UserListComponent implements OnInit {
  users: User[] = [];
  roles: Role[] = [];
  filteredUsers: User[] = [];
  
  // Pagination
  currentPage = 1;
  pageSize = 5;

  // Search/Filter
  searchTerm = '';
  statusFilter = '';

  // Modal State
  isModalOpen = false;
  isEditMode = false;
  userForm!: FormGroup;
  currentUser: User | null = null;
  // Sort State
  sortColumn: keyof User | '' = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(
    private dataService: DataService, 
    private exportService: ExportService,
    private fb: FormBuilder
  ) {}

  ngOnInit() {
    this.dataService.getUsers().subscribe(data => {
      this.users = data;
      this.applyFilters();
    });

    this.dataService.getRoles().subscribe(data => {
      this.roles = data;
    });

    this.initForm();
  }

  initForm() {
    this.userForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      role: ['Employee', Validators.required],
      status: ['Active', Validators.required]
    });
  }

  applyFilters() {
    this.filteredUsers = this.users.filter(u => {
      const searchStr = this.searchTerm.toLowerCase();
      const matchSearch = Object.values(u).some(val => 
        val !== null && val !== undefined && val.toString().toLowerCase().includes(searchStr)
      );
      const matchStatus = this.statusFilter ? u.status === this.statusFilter : true;
      return matchSearch && matchStatus;
    });

    if (this.sortColumn) {
      this.filteredUsers.sort((a, b) => {
        const valA = a[this.sortColumn as keyof User];
        const valB = b[this.sortColumn as keyof User];
        if (valA! < valB!) return this.sortDirection === 'asc' ? -1 : 1;
        if (valA! > valB!) return this.sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    this.currentPage = 1; // reset pagination
  }

  sortTable(column: keyof User) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  exportToExcel() {
    this.exportService.exportAsExcelFile(this.filteredUsers, 'UsersData');
  }

  get paginatedUsers() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredUsers.slice(start, start + this.pageSize);
  }

  onPageChange(page: number) {
    this.currentPage = page;
  }

  openAddModal() {
    this.isEditMode = false;
    this.currentUser = null;
    this.userForm.reset({ role: 'Employee', status: 'Active' });
    this.isModalOpen = true;
  }

  openEditModal(user: User) {
    this.isEditMode = true;
    this.currentUser = user;
    this.userForm.patchValue(user);
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  saveUser() {
    if (this.userForm.invalid) return;

    const val = this.userForm.value;
    if (this.isEditMode && this.currentUser) {
      this.dataService.updateUser({
        ...this.currentUser,
        ...val,
        lastModified: new Date().toISOString()
      });
    } else {
      this.dataService.addUser({
        id: '',
        ...val,
        lastModified: new Date().toISOString()
      });
    }
    this.closeModal();
  }

  deleteUser(id: string) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.dataService.deleteUser(id);
    }
  }
}
