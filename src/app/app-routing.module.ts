import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { AuthGuard } from './core/guards/auth.guard';

const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule)
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { 
        path: 'dashboard', 
        loadChildren: () => import('./features/dashboard/dashboard.module').then(m => m.DashboardModule) 
      },
      { 
        path: 'users', 
        loadChildren: () => import('./features/users/users.module').then(m => m.UsersModule) 
      },
      { 
        path: 'employees', 
        loadChildren: () => import('./features/employees/employees.module').then(m => m.EmployeesModule) 
      },
      { 
        path: 'customers', 
        loadChildren: () => import('./features/customers/customers.module').then(m => m.CustomersModule) 
      },
      { 
        path: 'vendors', 
        loadChildren: () => import('./features/vendors/vendors.module').then(m => m.VendorsModule) 
      },
      { 
        path: 'products', 
        loadChildren: () => import('./features/products/products.module').then(m => m.ProductsModule) 
      },
      { 
        path: 'inventory', 
        loadChildren: () => import('./features/inventory/inventory.module').then(m => m.InventoryModule) 
      },
      { 
        path: 'orders', 
        loadChildren: () => import('./features/orders/orders.module').then(m => m.OrdersModule) 
      },
      { 
        path: 'purchases', 
        loadChildren: () => import('./features/purchases/purchases.module').then(m => m.PurchasesModule) 
      },
      { 
        path: 'sales', 
        loadChildren: () => import('./features/sales/sales.module').then(m => m.SalesModule) 
      },
      { 
        path: 'finance', 
        loadChildren: () => import('./features/finance/finance.module').then(m => m.FinanceModule) 
      },
      { 
        path: 'warehouses', 
        loadChildren: () => import('./features/warehouses/warehouses.module').then(m => m.WarehousesModule) 
      },
      { 
        path: 'reports', 
        loadChildren: () => import('./features/reports/reports.module').then(m => m.ReportsModule) 
      },
      { 
        path: 'system', 
        loadChildren: () => import('./features/system/system.module').then(m => m.SystemModule) 
      }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
