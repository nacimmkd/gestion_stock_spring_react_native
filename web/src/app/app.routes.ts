import { Routes } from '@angular/router';
import { ProductsPage } from './pages/products-page/products-page';
import { CreateProductPage } from './pages/create-product-page/create-product-page';
import { DashboardPage } from './pages/dashboard-page/dashboard-page';

export const routes: Routes = [
  { path: '', component: DashboardPage, pathMatch: 'full' },
  { path: 'products', component: ProductsPage },
  { path: 'create', component: CreateProductPage },
  { path: 'dashboard', redirectTo: '', pathMatch: 'full' },
];
