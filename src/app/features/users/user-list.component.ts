import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgFor, NgIf } from '@angular/common';
import { UserService } from '../../core/services/user.service';
import { EmployeeService } from '../../core/services/employee.service';
import { RoleService } from '../../core/services/role.service';
import { UserInfo } from '../../core/models/user.model';
import { Employee, QueryParams } from '../../core/models/task.model';
import { Role } from '../../core/models/role.model';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { SearchFilterComponent, SearchFilterState } from '../../shared/components/search-filter.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [FormsModule, NgFor, NgIf, ConfirmDialogComponent, SearchFilterComponent],
  template: `
    <div class="container mt-4">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3>Users</h3>
        <button class="btn btn-primary" (click)="openCreateModal()">+ New User</button>
      </div>

      <app-search-filter
        [sortOptions]="[{value:'id',label:'ID'},{value:'username',label:'Username'},{value:'email',label:'Email'}]"
        filterLabel="Role"
        [filterOptions]="[{value:'Admin',label:'Admin'},{value:'Manager',label:'Manager'},{value:'Employee',label:'Employee'}]"
        (search)="onFilterSearch($event)"
        (filterChange)="onFilterSearch($event)">
      </app-search-filter>

      <!-- Loading / Error -->
      <div class="alert alert-danger" *ngIf="error">{{ error }}</div>
      <div class="text-center my-3" *ngIf="loading">
        <div class="spinner-border"></div>
      </div>

      <!-- Table -->
      <div class="table-responsive" *ngIf="!loading">
        <table class="table table-striped table-hover">
          <thead class="table-dark">
            <tr>
              <th>ID</th>
              <th>Username</th>
              <th>Email</th>
              <th>Employee</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let user of users">
              <td>{{ user.id }}</td>
              <td>{{ user.userName }}</td>
              <td>{{ user.email }}</td>
              <td>{{ user.employeeName }}</td>
              <td>{{ user.roles.join(', ') }}</td>
              <td>
                <button class="btn btn-sm btn-outline-primary me-1" (click)="openEditModal(user)">Edit</button>
                <button class="btn btn-sm btn-outline-danger" (click)="deleteUser(user.id)">Delete</button>
              </td>
            </tr>
            <tr *ngIf="users.length === 0">
              <td colspan="6" class="text-center text-muted">No users found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="d-flex justify-content-between align-items-center" *ngIf="!loading">
        <span>Page {{ currentPage + 1 }} of {{ totalPages || 1 }} ({{ totalElements }} total)</span>
        <div>
          <button class="btn btn-sm btn-outline-primary me-2" [disabled]="currentPage === 0" (click)="currentPage = currentPage - 1; loadUsers()">Previous</button>
          <button class="btn btn-sm btn-outline-primary" [disabled]="currentPage >= totalPages - 1" (click)="currentPage = currentPage + 1; loadUsers()">Next</button>
        </div>
      </div>
    </div>

    <!-- Create Modal -->
    <div class="modal fade" [class.show]="showCreateModal" [style.display]="showCreateModal ? 'block' : 'none'" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Create User</h5>
            <button type="button" class="btn-close" (click)="showCreateModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Username *</label>
              <input type="text" class="form-control" [(ngModel)]="createForm.userName" required>
            </div>
            <div class="mb-3">
              <label class="form-label">Password *</label>
              <input type="password" class="form-control" [(ngModel)]="createForm.password" required>
            </div>
            <div class="mb-3">
              <label class="form-label">Email</label>
              <input type="email" class="form-control" [(ngModel)]="createForm.email">
            </div>
            <div class="mb-3">
              <label class="form-label">Employee</label>
              <select class="form-select" [(ngModel)]="createForm.employeeId">
                <option [ngValue]="0" disabled>Select employee</option>
                <option *ngFor="let emp of employees" [ngValue]="emp.id">
                  {{ emp.firstName }} {{ emp.lastName }}
                </option>
              </select>
            </div>
            <div class="mb-3">
              <label class="form-label">Role</label>
              <select class="form-select" [(ngModel)]="createForm.roleId">
                <option [ngValue]="0" disabled>Select role</option>
                <option *ngFor="let role of roles" [ngValue]="role.id">
                  {{ role.name }}
                </option>
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="showCreateModal = false">Cancel</button>
            <button class="btn btn-primary" (click)="createUser()"
                    [disabled]="!createForm.userName || !createForm.password">Create</button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop fade show" *ngIf="showCreateModal"></div>

    <!-- Edit Modal -->
    <div class="modal fade" [class.show]="showEditModal" [style.display]="showEditModal ? 'block' : 'none'" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Edit User</h5>
            <button type="button" class="btn-close" (click)="showEditModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Email</label>
              <input type="email" class="form-control" [(ngModel)]="editForm.email">
            </div>
            <div class="mb-3">
              <label class="form-label">Password</label>
              <input type="password" class="form-control" [(ngModel)]="editForm.password"
                     placeholder="Leave blank to keep current password">
            </div>
            <div class="mb-3">
              <label class="form-label">Role</label>
              <select class="form-select" [(ngModel)]="editForm.roleId">
                <option [ngValue]="0" disabled>Select role</option>
                <option *ngFor="let role of roles" [ngValue]="role.id">
                  {{ role.name }}
                </option>
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="showEditModal = false">Cancel</button>
            <button class="btn btn-primary" (click)="saveEdit()">Save</button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop fade show" *ngIf="showEditModal"></div>

    <app-confirm-dialog
      [visible]="showDeleteConfirm"
      title="Delete User"
      message="Are you sure you want to delete this user?"
      (confirmed)="confirmDelete()"
      (cancelled)="showDeleteConfirm = false">
    </app-confirm-dialog>
  `,
  styles: [`
    .modal.show { display: block; }
  `]
})
export class UserListComponent implements OnInit {
  users: UserInfo[] = [];
  employees: Employee[] = [];
  roles: Role[] = [];

  currentPage = 0;
  pageSize = 5;
  totalElements = 0;
  totalPages = 0;

  sortBy = 'id';
  sortDirection = 'asc';
  globalSearch = '';
  roleFilter = '';

  showCreateModal = false;
  showEditModal = false;

  createForm = { userName: '', password: '', email: '', employeeId: 0, roleId: 0 };
  editForm = { id: 0, email: '', password: '', roleId: 0 };

  loading = false;
  error = '';
  showDeleteConfirm = false;
  deleteTargetId = 0;

  constructor(
    private userService: UserService,
    private employeeService: EmployeeService,
    private roleService: RoleService
  ) {}

  ngOnInit() {
    this.loadUsers();
    this.loadEmployees();
    this.loadRoles();
  }

  onFilterSearch(state: SearchFilterState) {
    this.globalSearch = state.globalSearch;
    this.roleFilter = state.extraFilter;
    this.sortBy = state.sortBy;
    this.sortDirection = state.sortDirection;
    this.pageSize = state.pageSize;
    this.currentPage = 0;
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.error = '';
    const params: QueryParams = {
      page: this.currentPage,
      size: this.pageSize,
      sortBy: this.sortBy,
      sortDirection: this.sortDirection,
      globalSearch: this.globalSearch || undefined,
      filters: []
    };
    if (this.roleFilter) {
      params.filters = [{ field: 'role', operator: 'EQUALS', value: this.roleFilter }];
    }
    this.userService.getFiltered(params).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) {
          this.users = res.data.content;
          this.totalElements = res.data.totalElements;
          this.totalPages = res.data.totalPages;
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Failed to load users';
      }
    });
  }

  loadEmployees() {
    this.employeeService.getAll().subscribe({
      next: (res) => {
        if (res.success) this.employees = res.data;
      }
    });
  }

  loadRoles() {
    this.roleService.getRoles().subscribe({
      next: (res) => {
        if (res.success) this.roles = res.data;
      }
    });
  }

  openCreateModal() {
    this.createForm = { userName: '', password: '', email: '', employeeId: 0, roleId: 0 };
    this.showCreateModal = true;
  }

  createUser() {
    this.userService.create(this.createForm).subscribe({
      next: (res) => {
        if (res.success) {
          this.showCreateModal = false;
          this.loadUsers();
        }
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to create user';
      }
    });
  }

  openEditModal(user: UserInfo) {
    this.editForm = {
      id: user.id,
      email: user.email,
      password: '',
      roleId: 0
    };
    this.showEditModal = true;
  }

  saveEdit() {
    const { id, ...updateData } = this.editForm;
    const dto: any = {};
    if (updateData.email) dto.email = updateData.email;
    if (updateData.password) dto.password = updateData.password;
    if (updateData.roleId) dto.roleId = updateData.roleId;

    this.userService.update(id, dto).subscribe({
      next: (res) => {
        if (res.success) {
          this.showEditModal = false;
          this.loadUsers();
        }
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to update user';
      }
    });
  }

  deleteUser(id: number) {
    this.deleteTargetId = id;
    this.showDeleteConfirm = true;
  }

  confirmDelete() {
    this.showDeleteConfirm = false;
    this.userService.delete(this.deleteTargetId).subscribe({
      next: (res) => {
        if (res.success) this.loadUsers();
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to delete user';
      }
    });
  }
}
