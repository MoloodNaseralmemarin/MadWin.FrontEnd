import { Routes } from '@angular/router';

import { Placeholder } from '../../shared/components/placeholder/placeholder';

export const ACCOUNT_ROUTES: Routes = [
  {
    path: '',
    component: Placeholder,
    title: 'حساب کاربری | ماد وین',
    data: { heading: 'حساب کاربری' },
  },
];
