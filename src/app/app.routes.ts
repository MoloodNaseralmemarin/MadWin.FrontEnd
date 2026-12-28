import { Routes } from '@angular/router';
import { authGuard, staffGuard } from './core/guards/auth.guard';

import { MainLayout } from './layouts/main-layout/main-layout';
import { AuthLayout } from './layouts/auth-layout/auth-layout';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: '',
        loadComponent: () => import('./features/home/home').then((m) => m.HomeComponent),
        title: 'خانه | فروشگاه اینترنتی مادوین',
      },
      {
        path: 'products',
        loadComponent: () => import('./features/products/products').then((m) => m.ProductsPage),
        title: 'محصولات | مادوین',
      },
      {
        path: 'products/:slug',
        loadComponent: () => import('./features/products/products').then((m) => m.ProductsPage),
        title: 'جزئیات محصول | مادوین',
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./features/categories/categories').then((m) => m.CategoriesPage),
        title: 'دسته‌بندی‌ها | مادوین',
      },
      {
        path: 'categories/:slug',
        loadComponent: () =>
          import('./features/categories/categories').then((m) => m.CategoriesPage),
        title: 'دسته‌بندی | مادوین',
      },
      {
        path: 'cart',
        loadComponent: () => import('./features/cart/cart').then((m) => m.CartPage),
        title: 'سبد خرید | مادوین',
      },
      {
        path: 'checkout',
        canActivate: [authGuard],
        loadComponent: () => import('./features/checkout/checkout.page').then((m) => m.CheckoutPage),
        title: 'تسویه حساب | مادوین',
      },
      {
        path: 'checkout/success',
        canActivate: [authGuard],
        loadComponent: () => import('./features/checkout/checkout-success.page').then((m) => m.CheckoutSuccessPage),
        title: 'ثبت سفارش | مادوین',
      },
      {
        path: 'orders/:id/invoice',
        canActivate: [authGuard],
        loadComponent: () => import('./features/checkout/order-invoice.page').then((m) => m.OrderInvoicePage),
        title: 'فاکتور سفارش | مادوین',
      },
      {
        path: 'auth',
        component: AuthLayout,
        children: [
          {
            path: 'login',
            loadComponent: () => import('./features/auth/login').then((m) => m.LoginPage),
            title: 'ورود | مادوین',
          },
          {
            path: 'register',
            loadComponent: () => import('./features/auth/register').then((m) => m.RegisterPage),
            title: 'ثبت‌نام | مادوین',
          },
        ],
      },
      {
        path: 'account',
        canActivate: [authGuard],
        loadComponent: () => import('./features/account/account.page').then((m) => m.AccountPage),
        title: 'حساب کاربری | مادوین',
      },
      {
        path: 'admin/products/new',
        canActivate: [staffGuard],
        loadComponent: () => import('./features/admin/admin-products/admin-product-create.page').then((m) => m.AdminProductCreatePage),
        title: 'ثبت محصول جدید | مادوین',
      },
      {
        path: 'admin/products/:id/edit',
        canActivate: [staffGuard],
        loadComponent: () => import('./features/admin/admin-products/admin-product-edit.page').then((m) => m.AdminProductEditPage),
        title: 'ویرایش محصول | مادوین',
      },
      {
        path: 'admin/products',
        canActivate: [staffGuard],
        loadComponent: () => import('./features/admin/admin-products/admin-products.page').then((m) => m.AdminProductsPage),
        title: 'مدیریت محصولات | مادوین',
      },
      {
        path: '**',
        loadComponent: () =>
          import('./features/not-found/not-found').then((m) => m.NotFoundPage),
        title: 'صفحه پیدا نشد | مادوین',
      },
    ],
  },
];
