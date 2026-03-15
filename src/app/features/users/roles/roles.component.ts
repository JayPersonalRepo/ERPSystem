import { Component, OnInit } from '@angular/core';
import { DataService } from '../../../core/services/data.service';
import { Role } from '../../../core/models/erp.models';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-roles',
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.scss']
})
export class RolesComponent implements OnInit {
  roles: Role[] = [];
  filteredRoles: Role[] = [];
  searchTerm: string = '';
  
  availablePermissions = [
    'Users_Read', 'Users_Write', 'Users_Delete',
    'Orders_All', 'Orders_Read', 
    'Products_All', 'Products_Read',
    'Finance_Read', 'Finance_Write'
  ];

  isModalOpen = false;
  isEditMode = false;
  roleForm!: FormGroup;
  currentRole: Role | null = null;
  selectedPerms: Set<string> = new Set();

  constructor(private dataService: DataService, private fb: FormBuilder) {}

  ngOnInit() {
    this.dataService.getRoles().subscribe(roles => {
      this.roles = roles;
      this.filteredRoles = roles;
    });
    this.roleForm = this.fb.group({
      name: ['', Validators.required]
    });
  }

  applyFilters() {
    this.filteredRoles = this.roles.filter(role => 
      role.name.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  togglePermission(perm: string) {
    if (this.selectedPerms.has(perm)) {
      this.selectedPerms.delete(perm);
    } else {
      this.selectedPerms.add(perm);
    }
  }

  hasPermission(perm: string) {
    return this.selectedPerms.has(perm) || this.selectedPerms.has('All');
  }

  openAddModal() {
    this.isEditMode = false;
    this.currentRole = null;
    this.roleForm.reset();
    this.selectedPerms.clear();
    this.isModalOpen = true;
  }

  openEditModal(role: Role) {
    this.isEditMode = true;
    this.currentRole = role;
    this.roleForm.patchValue({ name: role.name });
    this.selectedPerms = new Set(role.permissions);
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  saveRole() {
    if (this.roleForm.invalid) return;
    
    const roleData: Role = {
      id: this.currentRole ? this.currentRole.id : '',
      name: this.roleForm.value.name,
      permissions: Array.from(this.selectedPerms),
      userCount: this.currentRole ? this.currentRole.userCount : 0
    };

    if (this.isEditMode) {
      this.dataService.updateRole(roleData);
    } else {
      this.dataService.addRole(roleData);
    }
    
    this.closeModal();
  }

  deleteRole(id: string) {
    if (confirm('Are you sure you want to delete this role?')) {
      this.dataService.deleteRole(id);
    }
  }
}
