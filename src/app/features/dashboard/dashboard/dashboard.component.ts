import { Component, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { DataService } from '../../../core/services/data.service';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, AfterViewInit {
  @ViewChild('salesChart') salesChartRef!: ElementRef;
  @ViewChild('inventoryChart') inventoryChartRef!: ElementRef;

  totalRevenue = 0;
  totalOrders = 0;
  totalEmployees = 0;
  lowStockItems = 0;

  notifications: any[] = [];
  recentAudits: any[] = [];

  constructor(private dataService: DataService) {}

  ngOnInit() {
    this.dataService.getOrders().subscribe(orders => {
      this.totalOrders = orders.length;
      this.totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    });

    this.dataService.getEmployees().subscribe(emps => {
      this.totalEmployees = emps.filter(e => e.status === 'Active').length;
    });

    this.dataService.getProducts().subscribe(prods => {
      this.lowStockItems = prods.filter(p => p.stock < 10).length;
    });

    this.dataService.getNotifications().subscribe(notes => {
      this.notifications = notes.slice(0, 5);
    });

    this.dataService.getAuditLogs().subscribe(logs => {
      this.recentAudits = logs.slice(0, 5);
    });
  }

  ngAfterViewInit() {
    this.initSalesChart();
    this.initInventoryChart();
  }

  initSalesChart() {
    new Chart(this.salesChartRef.nativeElement, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
        datasets: [{
          label: 'Revenue ($)',
          data: [12000, 19000, 15000, 25000, 22000, 30000, 28000],
          borderColor: '#4F46E5',
          backgroundColor: 'rgba(79, 70, 229, 0.1)',
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }

  initInventoryChart() {
    new Chart(this.inventoryChartRef.nativeElement, {
      type: 'doughnut',
      data: {
        labels: ['Electronics', 'Accessories', 'Furniture', 'Software'],
        datasets: [{
          data: [35, 25, 20, 20],
          backgroundColor: ['#4F46E5', '#10B981', '#F59E0B', '#3B82F6'],
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    });
  }
}
