import { Routes } from '@angular/router';

import { Placeholder } from '../../shared/components/placeholder/placeholder';

export const ACCOUNT_ROUTES: Routes = [
  {
    path: '',
    component: Placeholder,
    title: 'حساب کاربری | مدوین',
    data: { heading: 'حساب کاربری' },
  },
];
