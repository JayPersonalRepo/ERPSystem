import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class SettingsComponent implements OnInit {
  activeTab: string = 'profile';

  // Form Models
  profileData = {
    companyName: 'Acme Corporation ERP',
    email: 'support@acme.com',
    phone: '+1 (555) 019-2837',
    address: '123 Business Avenue, Suite 400\nNew York, NY 10001\nUnited States',
    timezone: '(GMT-05:00) Eastern Time (US & Canada)',
    dateFormat: 'MM/DD/YYYY'
  };

  appearanceData = {
    theme: 'light',
    sidebar: 'expanded',
    layout: 'fluid'
  };

  notificationData = {
    emailAlerts: true,
    smsAlerts: false,
    pushNotifications: true,
    weeklyDigest: true
  };

  securityData = {
    twoFactor: false,
    passwordExpiry: 90,
    sessionTimeout: 30
  };

  localizationData = {
    language: 'en',
    currency: 'USD',
    numberFormat: 'comma'
  };

  constructor() { }

  ngOnInit(): void {}

  setTab(tab: string) {
    this.activeTab = tab;
  }

  saveSettings() {
    // Simulated save
    alert('Settings saved successfully!');
  }
}
