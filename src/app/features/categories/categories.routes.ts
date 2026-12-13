import { Routes } from '@angular/router';

import { Placeholder } from '../../shared/components/placeholder/placeholder';

export const CATEGORIES_ROUTES: Routes = [
  {
    path: '',
    component: Placeholder,
    title: 'دسته‌بندی محصولات | مدوین',
    data: { heading: 'دسته‌بندی محصولات' },
  },
];
