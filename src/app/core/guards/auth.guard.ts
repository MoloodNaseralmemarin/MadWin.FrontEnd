import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  if (auth.isLoggedIn()) return true;
  return inject(Router).createUrlTree(['/auth/login'], { queryParams: { returnUrl: state.url } });
};

export const staffGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  if (auth.isLoggedIn() && auth.isStaff()) return true;
  if (!auth.isLoggedIn()) {
    return inject(Router).createUrlTree(['/auth/login'], { queryParams: { returnUrl: state.url } });
  }
  return inject(Router).createUrlTree(['/']);
};
