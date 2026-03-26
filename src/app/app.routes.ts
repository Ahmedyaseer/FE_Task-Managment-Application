import { Routes } from '@angular/router';
import { authGuard, permissionGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then(
        (m) => m.DashboardComponent
      ),
  },
  {
    path: 'tasks',
    canActivate: [permissionGuard('Task.Read')],
    loadComponent: () =>
      import('./features/tasks/task-list.component').then(
        (m) => m.TaskListComponent
      ),
  },
  {
    path: 'departments',
    canActivate: [permissionGuard('User.Manage')],
    loadComponent: () =>
      import('./features/departments/department-list.component').then(
        (m) => m.DepartmentListComponent
      ),
  },
  {
    path: 'employees',
    canActivate: [permissionGuard('User.Manage')],
    loadComponent: () =>
      import('./features/employees/employee-list.component').then(
        (m) => m.EmployeeListComponent
      ),
  },
  {
    path: 'users',
    canActivate: [permissionGuard('User.Manage')],
    loadComponent: () =>
      import('./features/users/user-list.component').then(
        (m) => m.UserListComponent
      ),
  },
  {
    path: 'roles',
    canActivate: [permissionGuard('User.Manage')],
    loadComponent: () =>
      import('./features/roles/role-permissions.component').then(
        (m) => m.RolePermissionsComponent
      ),
  },
];
