import { isPlatformServer } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthContext } from '../services/auth.service';

export const authGuard: CanActivateFn = async () => {
  // The server can't see the user's session, so the browser has to decide.
  if (isPlatformServer(inject(PLATFORM_ID))) return true;

  const auth = inject(AuthContext);
  const router = inject(Router);

  await auth.whenReady();
  return auth.isAuthenticated() || router.createUrlTree(['/login']);
};
