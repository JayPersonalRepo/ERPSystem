import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent {
  @Input() collapsed = false;

  menuItems = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'Users & Roles', icon: 'people', route: '/users' },
    { label: 'Employees', icon: 'badge', route: '/employees' },
    { label: 'Customers', icon: 'groups', route: '/customers' },
    { label: 'Vendors', icon: 'storefront', route: '/vendors' },
    { label: 'Products', icon: 'inventory_2', route: '/products' },
    { label: 'Inventory', icon: 'warehouse', route: '/inventory' },
    { label: 'Orders', icon: 'shopping_cart', route: '/orders' },
    { label: 'Purchases', icon: 'receipt_long', route: '/purchases' },
    { label: 'Sales', icon: 'point_of_sale', route: '/sales' },
    { label: 'Finance', icon: 'account_balance', route: '/finance' },
    { label: 'Warehouses', icon: 'business', route: '/warehouses' },
    { label: 'Reports', icon: 'bar_chart', route: '/reports' },
    { label: 'System', icon: 'settings', route: '/system' },
  ];
}
