import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import * as Models from '../models/erp.models';

@Injectable({
  providedIn: 'root'
})
export class DataService {

  private initialUsers: Models.User[] = [
    { id: 'u1', name: 'Alice Smith', email: 'alice@erp.com', role: 'Admin', status: 'Active', lastModified: '2023-10-01' },
    { id: 'u2', name: 'Bob Johnson', email: 'bob@erp.com', role: 'Manager', status: 'Active', lastModified: '2023-10-05' },
    { id: 'u3', name: 'Charlie Davis', email: 'charlie@erp.com', role: 'Employee', status: 'Inactive', lastModified: '2023-09-20' },
  ];

  private initialRoles: Models.Role[] = [
    { id: 'r1', name: 'Admin', permissions: ['All'], userCount: 1 },
    { id: 'r2', name: 'Manager', permissions: ['Users_Read', 'Orders_All', 'Products_All'], userCount: 5 },
    { id: 'r3', name: 'Employee', permissions: ['Orders_Read', 'Products_Read'], userCount: 42 },
  ];

  private initialEmployees: Models.Employee[] = [
    { id: 'e1', firstName: 'John', lastName: 'Doe', department: 'IT', position: 'Developer', email: 'john@erp.com', status: 'Active', hireDate: '2021-06-15' },
    { id: 'e2', firstName: 'Jane', lastName: 'Roe', department: 'HR', position: 'Manager', email: 'jane@erp.com', status: 'Active', hireDate: '2019-03-10' },
  ];

  private initialCustomers: Models.Customer[] = [
    { id: 'c1', name: 'Acme Corp', company: 'Acme Corp', email: 'contact@acme.com', phone: '555-0100', status: 'Active', totalSpend: 15400.50 },
    { id: 'c2', name: 'Tech Solutions', company: 'Tech Solutions LLC', email: 'info@techsol.com', phone: '555-0101', status: 'Lead', totalSpend: 0 },
  ];

  private initialVendors: Models.Vendor[] = [
    { id: 'v1', name: 'Global Supplies', contactPerson: 'Mark Supplier', email: 'mark@globalsupplies.com', performanceScore: 95, status: 'Active' },
    { id: 'v2', name: 'Fast Shipping Co', contactPerson: 'Lisa Ship', email: 'lisa@fastship.com', performanceScore: 82, status: 'Active' },
  ];

  private initialProducts: Models.Product[] = [
    { id: 'p1', sku: 'LAP-001', name: 'Enterprise Laptop', category: 'Electronics', price: 1200.00, stock: 45, status: 'In Stock' },
    { id: 'p2', sku: 'MOU-002', name: 'Wireless Mouse', category: 'Accessories', price: 25.00, stock: 120, status: 'In Stock' },
    { id: 'p3', sku: 'MON-003', name: '4K Monitor', category: 'Electronics', price: 350.00, stock: 4, status: 'Low Stock' },
  ];

  private initialOrders: Models.Order[] = [
    { id: 'o1', customerId: 'c1', customerName: 'Acme Corp', date: '2023-11-01', total: 2400.00, status: 'Delivered' },
    { id: 'o2', customerId: 'c2', customerName: 'Tech Solutions', date: '2023-11-05', total: 350.00, status: 'Processing' },
  ];

  private initialPurchases: Models.PurchaseOrder[] = [
    { id: 'po1', vendorName: 'Global Supplies', date: '2023-10-25', amount: 5000.00, status: 'Completed' },
    { id: 'po2', vendorName: 'Fast Shipping Co', date: '2023-11-10', amount: 1200.00, status: 'Pending Approval' },
  ];

  private initialSales: Models.SaleRecord[] = [
    { id: 's1', customerId: 'c1', customerName: 'Acme Corp', date: '2023-11-01', totalAmount: 2400.00, status: 'Completed' },
    { id: 's2', customerId: 'c2', customerName: 'Tech Solutions', date: '2023-11-05', totalAmount: 350.00, status: 'Pending' }
  ];

  private initialInvoices: Models.Invoice[] = [
    { id: 'inv1', orderId: 'o1', customerName: 'Acme Corp', amount: 2400.00, issueDate: '2023-11-01', dueDate: '2023-12-01', status: 'Paid' },
    { id: 'inv2', orderId: 'o2', customerName: 'Tech Solutions', amount: 350.00, issueDate: '2023-11-05', dueDate: '2023-12-05', status: 'Unpaid' },
  ];

  private initialWarehouses: Models.Warehouse[] = [
    { id: 'w1', name: 'Main Hub', location: 'New York, NY', manager: 'John Smith', capacity: 10000, utilization: 85, status: 'Active' },
    { id: 'w2', name: 'West Coast Distribution', location: 'Los Angeles, CA', manager: 'Sarah Jones', capacity: 5000, utilization: 42, status: 'Active' },
  ];

  private initialNotifications: Models.AppNotification[] = [
    { id: 'n1', title: 'New Order Received', message: 'Order #o2 from Tech Solutions.', date: '2023-11-12T10:00:00Z', isRead: false, type: 'Info' },
    { id: 'n2', title: 'Low Stock Alert', message: '4K Monitor is running low on stock (4 left).', date: '2023-11-12T11:00:00Z', isRead: false, type: 'Warning' },
  ];

  private initialAuditLogs: Models.AuditLog[] = [
    { id: 'al1', user: 'Admin User', action: 'Login', module: 'Auth', date: '2023-11-11 08:00:00', details: 'Successful login' },
    { id: 'al2', user: 'Bob Johnson', action: 'Update Order', module: 'Orders', date: '2023-11-11 09:15:00', details: 'Changed status of #o2 to Processing' },
  ];

  private usersSubject = new BehaviorSubject<Models.User[]>(this.initialUsers);
  private rolesSubject = new BehaviorSubject<Models.Role[]>(this.initialRoles);
  private employeesSubject = new BehaviorSubject<Models.Employee[]>(this.initialEmployees);
  private customersSubject = new BehaviorSubject<Models.Customer[]>(this.initialCustomers);
  private vendorsSubject = new BehaviorSubject<Models.Vendor[]>(this.initialVendors);
  private productsSubject = new BehaviorSubject<Models.Product[]>(this.initialProducts);
  private ordersSubject = new BehaviorSubject<Models.Order[]>(this.initialOrders);
  private purchasesSubject = new BehaviorSubject<Models.PurchaseOrder[]>(this.initialPurchases);
  private salesSubject = new BehaviorSubject<Models.SaleRecord[]>(this.initialSales);
  private invoicesSubject = new BehaviorSubject<Models.Invoice[]>(this.initialInvoices);
  private warehousesSubject = new BehaviorSubject<Models.Warehouse[]>(this.initialWarehouses);
  private notificationsSubject = new BehaviorSubject<Models.AppNotification[]>(this.initialNotifications);
  private auditsSubject = new BehaviorSubject<Models.AuditLog[]>(this.initialAuditLogs);

  constructor() {}

  getUsers(): Observable<Models.User[]> { return this.usersSubject.asObservable().pipe(delay(300)); }
  addUser(user: Models.User) { this.usersSubject.next([...this.usersSubject.value, { ...user, id: 'u' + Date.now() }]); }
  updateUser(user: Models.User) { this.usersSubject.next(this.usersSubject.value.map(u => u.id === user.id ? user : u)); }
  deleteUser(id: string) { this.usersSubject.next(this.usersSubject.value.filter(u => u.id !== id)); }

  getRoles(): Observable<Models.Role[]> { return this.rolesSubject.asObservable().pipe(delay(300)); }
  addRole(role: Models.Role) { this.rolesSubject.next([...this.rolesSubject.value, { ...role, id: 'r' + Date.now() }]); }
  updateRole(role: Models.Role) { this.rolesSubject.next(this.rolesSubject.value.map(r => r.id === role.id ? role : r)); }
  deleteRole(id: string) { this.rolesSubject.next(this.rolesSubject.value.filter(r => r.id !== id)); }

  getEmployees(): Observable<Models.Employee[]> { return this.employeesSubject.asObservable().pipe(delay(300)); }
  addEmployee(emp: Models.Employee) { this.employeesSubject.next([...this.employeesSubject.value, { ...emp, id: 'e' + Date.now() }]); }
  updateEmployee(emp: Models.Employee) { this.employeesSubject.next(this.employeesSubject.value.map(e => e.id === emp.id ? emp : e)); }
  deleteEmployee(id: string) { this.employeesSubject.next(this.employeesSubject.value.filter(e => e.id !== id)); }

  getCustomers(): Observable<Models.Customer[]> { return this.customersSubject.asObservable().pipe(delay(300)); }
  addCustomer(cust: Models.Customer) { this.customersSubject.next([...this.customersSubject.value, { ...cust, id: 'c' + Date.now() }]); }
  updateCustomer(cust: Models.Customer) { this.customersSubject.next(this.customersSubject.value.map(c => c.id === cust.id ? cust : c)); }
  deleteCustomer(id: string) { this.customersSubject.next(this.customersSubject.value.filter(c => c.id !== id)); }

  getVendors(): Observable<Models.Vendor[]> { return this.vendorsSubject.asObservable().pipe(delay(300)); }
  addVendor(vnd: Models.Vendor) { this.vendorsSubject.next([...this.vendorsSubject.value, { ...vnd, id: 'v' + Date.now() }]); }
  updateVendor(vnd: Models.Vendor) { this.vendorsSubject.next(this.vendorsSubject.value.map(v => v.id === vnd.id ? vnd : v)); }
  deleteVendor(id: string) { this.vendorsSubject.next(this.vendorsSubject.value.filter(v => v.id !== id)); }

  getProducts(): Observable<Models.Product[]> { return this.productsSubject.asObservable().pipe(delay(300)); }
  addProduct(prod: Models.Product) { this.productsSubject.next([...this.productsSubject.value, { ...prod, id: 'p' + Date.now() }]); }
  updateProduct(prod: Models.Product) { this.productsSubject.next(this.productsSubject.value.map(p => p.id === prod.id ? prod : p)); }
  deleteProduct(id: string) { this.productsSubject.next(this.productsSubject.value.filter(p => p.id !== id)); }

  getOrders(): Observable<Models.Order[]> { return this.ordersSubject.asObservable().pipe(delay(300)); }
  addOrder(ord: Models.Order) { this.ordersSubject.next([...this.ordersSubject.value, { ...ord, id: 'o' + Date.now() }]); }
  updateOrder(ord: Models.Order) { this.ordersSubject.next(this.ordersSubject.value.map(o => o.id === ord.id ? ord : o)); }
  deleteOrder(id: string) { this.ordersSubject.next(this.ordersSubject.value.filter(o => o.id !== id)); }

  getPurchases(): Observable<Models.PurchaseOrder[]> { return this.purchasesSubject.asObservable().pipe(delay(300)); }
  addPurchase(po: Models.PurchaseOrder) { this.purchasesSubject.next([...this.purchasesSubject.value, { ...po, id: 'po' + Date.now() }]); }
  updatePurchase(po: Models.PurchaseOrder) { this.purchasesSubject.next(this.purchasesSubject.value.map(p => p.id === po.id ? po : p)); }
  deletePurchase(id: string) { this.purchasesSubject.next(this.purchasesSubject.value.filter(p => p.id !== id)); }

  getSales(): Observable<Models.SaleRecord[]> { return this.salesSubject.asObservable().pipe(delay(300)); }
  addSale(sale: Models.SaleRecord) { this.salesSubject.next([...this.salesSubject.value, { ...sale, id: 's' + Date.now() }]); }
  updateSale(sale: Models.SaleRecord) { this.salesSubject.next(this.salesSubject.value.map(s => s.id === sale.id ? sale : s)); }
  deleteSale(id: string) { this.salesSubject.next(this.salesSubject.value.filter(s => s.id !== id)); }

  getInvoices(): Observable<Models.Invoice[]> { return this.invoicesSubject.asObservable().pipe(delay(300)); }
  addInvoice(inv: Models.Invoice) { this.invoicesSubject.next([...this.invoicesSubject.value, { ...inv, id: 'inv' + Date.now() }]); }
  updateInvoice(inv: Models.Invoice) { this.invoicesSubject.next(this.invoicesSubject.value.map(i => i.id === inv.id ? inv : i)); }
  deleteInvoice(id: string) { this.invoicesSubject.next(this.invoicesSubject.value.filter(i => i.id !== id)); }
  
  getWarehouses(): Observable<Models.Warehouse[]> { return this.warehousesSubject.asObservable().pipe(delay(300)); }
  addWarehouse(wh: Models.Warehouse) { this.warehousesSubject.next([...this.warehousesSubject.value, { ...wh, id: 'w' + Date.now() }]); }
  updateWarehouse(wh: Models.Warehouse) { this.warehousesSubject.next(this.warehousesSubject.value.map(w => w.id === wh.id ? wh : w)); }
  deleteWarehouse(id: string) { this.warehousesSubject.next(this.warehousesSubject.value.filter(w => w.id !== id)); }

  getNotifications(): Observable<Models.AppNotification[]> { return this.notificationsSubject.asObservable(); }
  markNotificationRead(id: string) { this.notificationsSubject.next(this.notificationsSubject.value.map(n => n.id === id ? { ...n, isRead: true } : n)); }

  getAuditLogs(): Observable<Models.AuditLog[]> { return this.auditsSubject.asObservable().pipe(delay(300)); }
  logAction(user: string, action: string, module: string, details: string) {
    this.auditsSubject.next([{ id: 'al'+Date.now(), user, action, module, date: new Date().toISOString(), details }, ...this.auditsSubject.value]);
  }
}
