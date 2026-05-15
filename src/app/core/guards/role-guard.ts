import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

export const roleGuard: CanActivateFn = (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const userRole = auth.getCurrentUserRole();
  const allowedRoles: string[] = route.data['roles'] || [];

  if (auth.isLoggedIn() && allowedRoles.includes(userRole || '')) {
    return true;
  }

  return router.createUrlTree(['/']);
};
