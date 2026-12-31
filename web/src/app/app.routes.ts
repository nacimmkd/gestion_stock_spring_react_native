import { Routes } from '@angular/router';
import { authGuard } from './features/auth/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Stocki · Gestion de stock',
    loadComponent: () => import('./pages/landing-page/landing-page').then((m) => m.LandingPage),
  },
  {
    path: 'login',
    title: 'Connexion · Stocki',
    loadComponent: () => import('./pages/login-page/login-page').then((m) => m.LoginPage),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    title: 'Tableau de bord · Stocki',
    data: { insideApp: true },
    loadComponent: () => import('./pages/dashboard-page/dashboard-page').then((m) => m.DashboardPage),
  },
  {
    path: 'products',
    canActivate: [authGuard],
    title: 'Produits · Stocki',
    data: { insideApp: true },
    loadComponent: () => import('./pages/products-page/products-page').then((m) => m.ProductsPage),
  },
  {
    path: 'create',
    canActivate: [authGuard],
    title: 'Nouveau produit · Stocki',
    data: { insideApp: true },
    loadComponent: () =>
      import('./pages/create-product-page/create-product-page').then((m) => m.CreateProductPage),
  },
  { path: '**', redirectTo: '' },
];
