import { Routes } from '@angular/router';

import { Placeholder } from '../../shared/components/placeholder/placeholder';

export const HOME_ROUTES: Routes = [
  {
    path: '',
    component: Placeholder,
    title: 'مدوین | فروشگاه اینترنتی پرده',
    data: { heading: 'صفحه اصلی' },
  },
];
