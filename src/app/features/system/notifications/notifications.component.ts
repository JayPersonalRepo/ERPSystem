import { Component, OnInit } from '@angular/core';
import { DataService } from '../../../core/services/data.service';
import { AppNotification } from '../../../core/models/erp.models';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss']
})
export class NotificationsComponent implements OnInit {
  notifications: AppNotification[] = [];
  filterStatus: 'all' | 'unread' = 'all';
  
  constructor(private dataService: DataService) {}

  ngOnInit() {
    this.dataService.getNotifications().subscribe(data => {
      this.notifications = data;
    });
  }

  getIcon(type: string): string {
    switch (type) {
      case 'Info': return 'info';
      case 'Warning': return 'warning';
      case 'Alert': return 'error';
      default: return 'notifications';
    }
  }

  getColorClass(type: string): string {
    switch (type) {
      case 'Info': return 'text-info';
      case 'Warning': return 'text-warning';
      case 'Alert': return 'text-danger';
      default: return 'text-muted';
    }
  }

  get filteredNotifications() {
    if (this.filterStatus === 'unread') {
      return this.notifications.filter(n => !n.isRead);
    }
    return this.notifications;
  }

  setFilter(status: 'all' | 'unread') {
    this.filterStatus = status;
  }

  markAsRead(id: string) {
    const notif = this.notifications.find(n => n.id === id);
    if(notif) {
      notif.isRead = true;
    }
  }

  markAllAsRead() {
    this.notifications.forEach(n => n.isRead = true);
  }

  deleteNotification(id: string, event: Event) {
    event.stopPropagation();
    this.notifications = this.notifications.filter(n => n.id !== id);
  }

  clearAll() {
    if (confirm('Are you sure you want to delete all notifications?')) {
      this.notifications = [];
    }
  }
}
