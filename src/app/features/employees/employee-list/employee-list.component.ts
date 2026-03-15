import { Component, OnInit } from '@angular/core';
import { DataService } from '../../../core/services/data.service';
import { ExportService } from '../../../core/services/export.service';
import { Employee } from '../../../core/models/erp.models';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-employee-list',
  templateUrl: './employee-list.component.html',
  styleUrls: ['./employee-list.component.scss']
})
export class EmployeeListComponent implements OnInit {
  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];
  
  currentPage = 1;
  pageSize = 5;
  searchTerm = '';
  deptFilter = '';

  departments = ['IT', 'HR', 'Finance', 'Sales', 'Marketing', 'Operations'];
  
  isModalOpen = false;
  isEditMode = false;
  employeeForm!: FormGroup;
  currentEmployee: Employee | null = null;
  // Sort State
  sortColumn: keyof Employee | '' = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(
    private dataService: DataService, 
    private exportService: ExportService,
    private fb: FormBuilder
  ) {}

  ngOnInit() {
    this.dataService.getEmployees().subscribe(data => {
      this.employees = data;
      this.applyFilters();
    });

    this.employeeForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      department: ['', Validators.required],
      position: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      status: ['Active', Validators.required],
      hireDate: ['', Validators.required]
    });
  }

  applyFilters() {
    this.filteredEmployees = this.employees.filter(e => {
      const searchStr = this.searchTerm.toLowerCase();
      const matchSearch = Object.values(e).some(val => 
        val !== null && val !== undefined && val.toString().toLowerCase().includes(searchStr)
      );
      const matchDept = this.deptFilter ? e.department === this.deptFilter : true;
      return matchSearch && matchDept;
    });

    if (this.sortColumn) {
      this.filteredEmployees.sort((a, b) => {
        const valA = a[this.sortColumn as keyof Employee];
        const valB = b[this.sortColumn as keyof Employee];
        if (valA! < valB!) return this.sortDirection === 'asc' ? -1 : 1;
        if (valA! > valB!) return this.sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    this.currentPage = 1;
  }

  sortTable(column: keyof Employee) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  exportToExcel() {
    this.exportService.exportAsExcelFile(this.filteredEmployees, 'EmployeesData');
  }

  get paginatedEmployees() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredEmployees.slice(start, start + this.pageSize);
  }

  onPageChange(page: number) {
    this.currentPage = page;
  }

  openAddModal() {
    this.isEditMode = false;
    this.currentEmployee = null;
    this.employeeForm.reset({ status: 'Active', hireDate: new Date().toISOString().split('T')[0] });
    this.isModalOpen = true;
  }

  openEditModal(emp: Employee) {
    this.isEditMode = true;
    this.currentEmployee = emp;
    this.employeeForm.patchValue(emp);
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  saveEmployee() {
    if (this.employeeForm.invalid) return;

    const val = this.employeeForm.value;
    if (this.isEditMode && this.currentEmployee) {
      this.dataService.updateEmployee({ ...this.currentEmployee, ...val });
    } else {
      this.dataService.addEmployee({ id: '', ...val });
    }
    this.closeModal();
  }

  deleteEmployee(id: string) {
    if (confirm('Are you sure you want to remove this employee?')) {
      this.dataService.deleteEmployee(id);
    }
  }
}
