# TMA Frontend - Angular SPA

The frontend for the AKG Task Management System. Built with Angular 17 standalone components, Bootstrap 5, and lazy-loaded routes.

## What This Module Does

This is a single-page application that provides the UI for:

- **Login** - JWT authentication with token storage
- **Dashboard** - Summary stats (departments, employees, tasks by status) with quick action links
- **Task Management** - Full CRUD with status badges, inline completion, filtering, sorting, and pagination
- **Employee Management** - CRUD with department assignment (Admin only)
- **Department Management** - CRUD with search/filter (Admin only)
- **User Management** - Create users, assign roles (Admin only)
- **Role Permissions** - Configure which permissions each role has (Admin only)

## Technology Stack

- **Angular 17** (Standalone Components, no NgModules)
- **TypeScript**
- **Bootstrap 5** for styling
- **RxJS** for reactive data flow
- **Lazy-loaded routes** for code splitting

## Prerequisites

- Node.js 18+
- Angular CLI 17+ (`npm install -g @angular/cli`)
- Backend API running at `http://localhost:5159`

## Quick Start

```bash
npm install
npx ng serve
```

The app starts at **http://localhost:4200**.

> **Important:** The backend API must be running first. The frontend connects to `http://localhost:5159/api`.

## Default Logins

| Username | Password | Role | Access |
|----------|----------|------|--------|
| `alice.johnson` | `Admin@123` | Admin | All pages |
| `bob.smith` | `Manager@123` | Manager | Dashboard + Tasks |
| `carol.williams` | `Employee@123` | Employee | Dashboard + Tasks |
| `david.brown` | `Employee@123` | Employee | Dashboard + Tasks |

## Pages & Routes

| Route | Guard | Component | Description |
|-------|-------|-----------|-------------|
| `/login` | None | `LoginComponent` | Username/password form |
| `/dashboard` | `authGuard` | `DashboardComponent` | Stats cards + quick actions |
| `/tasks` | `Task.Read` | `TaskListComponent` | Task CRUD + filter/sort/pagination |
| `/departments` | `User.Manage` | `DepartmentListComponent` | Department CRUD |
| `/employees` | `User.Manage` | `EmployeeListComponent` | Employee CRUD |
| `/users` | `User.Manage` | `UserListComponent` | User CRUD + role assignment |
| `/roles` | `User.Manage` | `RolePermissionsComponent` | Toggle permissions per role |

## Project Structure

```
src/app/
├── core/
│   ├── constants/
│   │   └── api.ts                     # API_BASE_URL constant
│   ├── guards/
│   │   └── auth.guard.ts              # authGuard + permissionGuard
│   ├── interceptors/
│   │   └── auth.interceptor.ts        # Adds Bearer token to requests
│   ├── models/
│   │   ├── auth.model.ts              # LoginRequest, LoginResponse, ApiResponse
│   │   ├── task.model.ts              # Task, Employee, Department, PagedResponse, QueryParams, TaskStatus
│   │   ├── user.model.ts              # UserInfo, CreateUser, UpdateUser
│   │   └── role.model.ts              # Role, Permission
│   └── services/
│       ├── auth.service.ts            # Login, logout, token/user storage, permission checks
│       ├── task.service.ts            # Task CRUD + filter
│       ├── employee.service.ts        # Employee CRUD + filter
│       ├── department.service.ts      # Department CRUD + filter
│       ├── user.service.ts            # User CRUD + filter
│       └── role.service.ts            # Roles + permissions management
├── features/
│   ├── auth/
│   │   └── login.component.ts         # Login page
│   ├── dashboard/
│   │   └── dashboard.component.ts     # Stats overview
│   ├── tasks/
│   │   └── task-list.component.ts     # Task table + create/edit modals
│   ├── departments/
│   │   └── department-list.component.ts
│   ├── employees/
│   │   └── employee-list.component.ts
│   ├── users/
│   │   └── user-list.component.ts
│   └── roles/
│       └── role-permissions.component.ts
├── shared/components/
│   ├── navbar.component.ts            # Top nav with role-aware links
│   ├── search-filter.component.ts     # Reusable search/filter/sort/pageSize bar
│   └── confirm-dialog.component.ts    # Reusable delete confirmation modal
├── app.component.ts                   # Root — renders navbar + router-outlet
├── app.config.ts                      # provideRouter, provideHttpClient with interceptor
└── app.routes.ts                      # Lazy-loaded route definitions
```

## Key Architecture Decisions

### Authentication Flow

1. User submits credentials on `/login`
2. `AuthService.login()` calls `POST /api/auth/login`
3. Token and user data stored in `localStorage`
4. `currentUser$` BehaviorSubject updated — navbar reacts
5. `AuthInterceptor` adds `Authorization: Bearer <token>` to all subsequent requests
6. `authGuard` / `permissionGuard` protect routes based on JWT permissions

### Reusable Search Filter

`SearchFilterComponent` is shared across Tasks, Employees, Departments, and Users pages. It emits a `SearchFilterState` with:
- `globalSearch` — free-text search
- `extraFilter` — dropdown filter (status, department, etc.)
- `sortBy` / `sortDirection` — column sorting
- `pageSize` — items per page

### API Communication

All services use a single `API_BASE_URL` constant from `core/constants/api.ts`. Every service follows the same pattern:
- `getAll()` / `getFiltered(params)` — list endpoints
- `create(dto)` / `update(id, dto)` / `delete(id)` — CRUD
- All responses are typed as `ApiResponse<T>` with `{ success, data, message }`

### Task Status Constants

Status IDs are defined in `core/models/task.model.ts` as a `TaskStatus` const object:
```typescript
export const TaskStatus = {
  Pending: 1,
  InProgress: 2,
  Completed: 3,
  Cancelled: 4,
} as const;
```

## Build

```bash
npx ng build
```

Build artifacts are output to `dist/tma-frontend/`.

## API Base URL

The backend URL is configured in `src/app/core/constants/api.ts`:

```typescript
export const API_BASE_URL = 'http://localhost:5159/api';
```

Update this if your backend runs on a different host or port.

## Troubleshooting

| Problem | Solution |
|---------|----------|
| **"Failed to load" errors** | Backend API must be running on `http://localhost:5159` first |
| **Login succeeds but redirects back to login** | Check browser console — token may not be stored. Clear localStorage and retry |
| **Pages show blank / 403** | The logged-in user's role may lack the required permission for that page |
| **`ng serve` not found** | Run `npm install -g @angular/cli` or use `npx ng serve` |
| **Node modules issues** | Delete `node_modules/` and `package-lock.json`, then run `npm install` |
