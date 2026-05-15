import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);

  if (auth.isLoggedIn()) {
    return true;
  }

  // For cookie-based auth, if not logged in, redirect to login
  // The validateToken call should be made during app initialization
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
