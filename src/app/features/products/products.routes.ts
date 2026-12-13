import { Routes } from '@angular/router';

import { Placeholder } from '../../shared/components/placeholder/placeholder';

export const PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    component: Placeholder,
    title: 'محصولات | مدوین',
    data: { heading: 'محصولات' },
  },
];
