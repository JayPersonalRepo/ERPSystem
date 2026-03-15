import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss']
})
export class ReportsComponent implements OnInit, AfterViewInit {
  @ViewChild('revenueChart') revenueChartRef!: ElementRef;
  @ViewChild('expenseChart') expenseChartRef!: ElementRef;
  
  chartRevenue: any;
  chartExpense: any;

  // Reports Table State
  searchTerm: string = '';
  reports = [
    { name: 'Q2 Financial Summary', type: 'Financial', date: 'Oct 15, 2023', size: '2.4 MB', typeClass: 'badge-primary' },
    { name: 'Annual Employee Review', type: 'HR', date: 'Oct 10, 2023', size: '1.1 MB', typeClass: 'badge-info' },
    { name: 'Inventory Audit 2023', type: 'Operations', date: 'Sep 28, 2023', size: '5.7 MB', typeClass: 'badge-warning' },
    { name: 'Sales Performance Q3', type: 'Sales', date: 'Sep 15, 2023', size: '3.2 MB', typeClass: 'badge-success' }
  ];
  filteredReports = [...this.reports];

  constructor() {}

  applyFilters() {
    this.filteredReports = this.reports.filter(r => {
      const searchStr = this.searchTerm.toLowerCase();
      return Object.values(r).some(val => 
        val !== null && val !== undefined && val.toString().toLowerCase().includes(searchStr)
      );
    });
  }

  ngOnInit() {}

  ngAfterViewInit() {
    this.initRevenueChart();
    this.initExpenseChart();
  }

  initRevenueChart() {
    this.chartRevenue = new Chart(this.revenueChartRef.nativeElement, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Revenue ($)',
          data: [65000, 59000, 80000, 81000, 56000, 95000],
          borderColor: '#4f46e5',
          backgroundColor: 'rgba(79, 70, 229, 0.1)',
          fill: true,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  initExpenseChart() {
    this.chartExpense = new Chart(this.expenseChartRef.nativeElement, {
      type: 'bar',
      data: {
        labels: ['HR', 'Marketing', 'Operations', 'IT', 'Sales'],
        datasets: [{
          label: 'Expenses ($)',
          data: [12000, 19000, 15000, 22000, 14000],
          backgroundColor: '#0ea5e9',
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        }
      }
    });
  }
}
