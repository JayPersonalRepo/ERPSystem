import { Component, OnInit } from '@angular/core';
import { DataService } from '../../../core/services/data.service';
import { ExportService } from '../../../core/services/export.service';
import { AuditLog } from '../../../core/models/erp.models';

@Component({
  selector: 'app-audit-logs',
  templateUrl: './audit-logs.component.html',
  styleUrls: ['./audit-logs.component.scss']
})
export class AuditLogsComponent implements OnInit {
  logs: AuditLog[] = [];
  filteredLogs: AuditLog[] = [];
  
  // Sort and Filter State
  sortColumn: keyof AuditLog | '' = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  searchTerm = '';
  moduleFilter = '';
  
  currentPage = 1;
  pageSize = 10;

  constructor(
    private dataService: DataService,
    private exportService: ExportService
  ) {}

  ngOnInit() {
    this.dataService.getAuditLogs().subscribe(data => {
      this.logs = data;
      this.applyFilters();
    });
  }

  applyFilters() {
    this.filteredLogs = this.logs.filter(log => {
      const searchStr = this.searchTerm.toLowerCase();
      const matchSearch = Object.values(log).some(val => 
        val !== null && val !== undefined && val.toString().toLowerCase().includes(searchStr)
      );
      const matchModule = this.moduleFilter ? log.module === this.moduleFilter : true;
      return matchSearch && matchModule;
    });

    if (this.sortColumn) {
      this.filteredLogs.sort((a, b) => {
        const valA = a[this.sortColumn as keyof AuditLog];
        const valB = b[this.sortColumn as keyof AuditLog];
        if (valA! < valB!) return this.sortDirection === 'asc' ? -1 : 1;
        if (valA! > valB!) return this.sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }
  }

  sortTable(column: keyof AuditLog) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  exportToExcel() {
    this.exportService.exportAsExcelFile(this.filteredLogs, 'AuditLogsData');
  }

  get paginatedLogs() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredLogs.slice(start, start + this.pageSize);
  }

  onPageChange(page: number) {
    this.currentPage = page;
  }

  getIcon(action: string): string {
    const act = action.toLowerCase();
    if (act.includes('created') || act.includes('added')) return 'add_circle';
    if (act.includes('updated') || act.includes('modified')) return 'edit';
    if (act.includes('deleted') || act.includes('removed')) return 'delete';
    if (act.includes('login') || act.includes('logout')) return 'login';
    return 'info';
  }
}
