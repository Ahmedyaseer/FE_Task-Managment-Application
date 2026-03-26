import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  if (authService.isAuthenticated()) return true;
  router.navigate(['/login']);
  return false;
};

export const adminGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  if (authService.isAuthenticated() && authService.isAdmin()) return true;
  router.navigate(['/login']);
  return false;
};

export const adminOrManagerGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const role = authService.getCurrentUser()?.role;
  if (authService.isAuthenticated() && (role === 'Admin' || role === 'Manager')) return true;
  router.navigate(['/login']);
  return false;
};

export const permissionGuard = (permission: string) => () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  if (authService.isAuthenticated() && authService.hasPermission(permission)) return true;
  router.navigate(['/dashboard']);
  return false;
};
