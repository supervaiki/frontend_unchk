import {inject} from '@angular/core';
import {Router} from '@angular/router';
import {Api} from '../services/api';

export const authGuard = () => {
  const api = inject(Api);
  const router = inject(Router);

  if (api.isAuthenticated()) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};

export const adminGuard = () => {
  const api = inject(Api);
  const router = inject(Router);

  if (api.isAuthenticated() && api.isAdmin()) {
    return true;
  }

  router.navigate(['/dashboard']);
  return false;
};
