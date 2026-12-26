import { Routes } from '@angular/router';

export const PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./products-page/products-page').then((m) => m.ProductsPage),
    title: 'محصولات | MadWin',
  },
  {
    path: ':slug',
    loadComponent: () => import('./product-detail-page/product-detail-page').then((m) => m.ProductDetailPage),
    title: 'جزئیات محصول | MadWin',
  },
];
