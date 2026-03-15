export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'Active' | 'Inactive';
  lastModified: string;
}

export interface Role {
  id: string;
  name: string;
  permissions: string[];
  userCount: number;
}

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  department: string;
  position: string;
  email: string;
  status: 'Active' | 'On Leave' | 'Terminated';
  hireDate: string;
}

export interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: 'Active' | 'Lead' | 'Inactive';
  totalSpend: number;
}

export interface Vendor {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  performanceScore: number;
  status: 'Active' | 'Pending' | 'Inactive';
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  date: string;
  total: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
}

export interface PurchaseOrder {
  id: string;
  vendorName: string;
  date: string;
  amount: number;
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'Completed';
}

export interface Invoice {
  id: string;
  orderId: string;
  customerName: string;
  amount: number;
  issueDate: string;
  dueDate: string;
  status: 'Paid' | 'Unpaid' | 'Overdue' | 'Void';
}

export interface SaleRecord {
  id: string;
  customerId: string;
  customerName: string;
  date: string;
  totalAmount: number;
  status: 'Completed' | 'Pending' | 'Refunded';
}

export interface Warehouse {
  id: string;
  name: string;
  location: string;
  manager: string;
  capacity: number;
  utilization: number;
  status: 'Active' | 'Maintenance' | 'Inactive';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  isRead: boolean;
  type: 'Info' | 'Warning' | 'Alert';
}

export interface AuditLog {
  id: string;
  user: string;
  action: string;
  module: string;
  date: string;
  details: string;
}
