import { Routes } from '@angular/router';

import { Placeholder } from '../../shared/components/placeholder/placeholder';

export const CART_ROUTES: Routes = [
  {
    path: '',
    component: Placeholder,
    title: 'سبد خرید | مدوین',
    data: { heading: 'سبد خرید' },
  },
];
