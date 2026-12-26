import { Routes } from '@angular/router';

import { MainLayout } from './layouts/main-layout/main-layout';
import { AuthLayout } from './layouts/auth-layout/auth-layout';

/**
 * Application routes.
 *
 * Storefront pages share the MainLayout shell; the authentication pages use
 * the AuthLayout. Every feature page is lazy-loaded.
 */
export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: '',
        loadComponent: () => import('./features/home/home').then((m) => m.HomeComponent),
        title: 'مدوین | فروشگاه اینترنتی پرده',
      },
      {
        path: 'products',
        loadComponent: () => import('./features/products/products').then((m) => m.ProductsPage),
        title: 'محصولات | مدوین',
      },
      {
        path: 'products/:slug',
        loadComponent: () => import('./features/products/products').then((m) => m.ProductsPage),
        title: 'جزئیات محصول | مدوین',
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./features/categories/categories').then((m) => m.CategoriesPage),
        title: 'دسته‌بندی‌ها | مدوین',
      },
      {
        path: 'categories/:slug',
        loadComponent: () =>
          import('./features/categories/categories').then((m) => m.CategoriesPage),
        title: 'دسته‌بندی | مدوین',
      },
      {
        path: 'cart',
        loadComponent: () => import('./features/cart/cart').then((m) => m.CartPage),
        title: 'سبد خرید | مدوین',
      },
      {
        path: 'auth',
        component: AuthLayout,
        children: [
          {
            path: 'login',
            loadComponent: () => import('./features/auth/login').then((m) => m.LoginPage),
            title: 'ورود | مدوین',
          },
          {
            path: 'register',
            loadComponent: () => import('./features/auth/register').then((m) => m.RegisterPage),
            title: 'ثبت‌نام | مدوین',
          },
        ],
      },
      {
        path: '**',
        loadComponent: () =>
<<<<<<< HEAD
          import('./shared/components/placeholder/placeholder').then((m) => m.Placeholder),
        title: 'صفحه یافت نشد | ماد وین',
        data: { heading: 'صفحه یافت نشد' },
=======
          import('./features/not-found/not-found').then((m) => m.NotFoundPage),
        title: 'صفحه یافت نشد | مدوین',
>>>>>>> f4e83cc3a36ca332222043f9519f8203bf2adb33
      },
    ],
  },
];
