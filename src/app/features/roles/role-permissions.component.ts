import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgFor, NgIf } from '@angular/common';
import { RoleService } from '../../core/services/role.service';
import { Role, Permission } from '../../core/models/role.model';

@Component({
  selector: 'app-role-permissions',
  standalone: true,
  imports: [FormsModule, NgFor, NgIf],
  template: `
    <div class="container mt-4">
      <h3 class="mb-4">Role Permissions</h3>

      <div class="alert alert-success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="alert alert-danger" *ngIf="errorMsg">{{ errorMsg }}</div>

      <!-- Role Selector -->
      <div class="card mb-4">
        <div class="card-body">
          <label class="form-label fw-bold">Select Role</label>
          <select class="form-select" [(ngModel)]="selectedRoleId" (change)="onRoleChange()">
            <option [ngValue]="0" disabled>-- Choose a role --</option>
            <option *ngFor="let role of roles" [ngValue]="role.id">
              {{ role.name }} — {{ role.description }}
            </option>
          </select>
        </div>
      </div>

      <!-- Permissions Panel -->
      <div class="card" *ngIf="selectedRole">
        <div class="card-header d-flex justify-content-between align-items-center">
          <div>
            <h5 class="mb-0">{{ selectedRole.name }}</h5>
            <small class="text-muted">{{ selectedRole.description }}</small>
          </div>
          <span class="badge bg-primary">{{ getSelectedCount() }} / {{ permissions.length }}</span>
        </div>
        <div class="card-body">
          <div class="row">
            <div class="col-md-6 mb-2" *ngFor="let perm of permissions">
              <div class="form-check perm-item" [class.perm-active]="isPermissionSelected(perm.id)">
                <input class="form-check-input" type="checkbox"
                       [id]="'perm-' + perm.id"
                       [checked]="isPermissionSelected(perm.id)"
                       (change)="togglePermission(perm.id)">
                <label class="form-check-label" [for]="'perm-' + perm.id">
                  {{ perm.name }}
                </label>
              </div>
            </div>
          </div>
        </div>
        <div class="card-footer d-flex justify-content-end align-items-center gap-3">
          <small class="text-muted">Please logout then login again to apply the changes</small>
          <button class="btn btn-primary" (click)="savePermissions()">Save Changes</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .perm-item {
      padding: 0.6rem 0.75rem;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
      transition: all 0.15s ease;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .perm-item .form-check-input { margin: 0; flex-shrink: 0; }
    .perm-item .form-check-label { margin: 0; cursor: pointer; }
    .perm-item:hover { border-color: #cbd5e1; background: #f8fafc; }
    .perm-active { border-color: #93c5fd; background: #eff6ff; }
  `]
})
export class RolePermissionsComponent implements OnInit {
  roles: Role[] = [];
  permissions: Permission[] = [];
  selectedRoleId = 0;
  selectedRole: Role | null = null;
  selectedPermIds = new Set<number>();
  successMsg = '';
  errorMsg = '';

  constructor(private roleService: RoleService) {}

  ngOnInit() { this.loadData(); }

  loadData() {
    this.roleService.getPermissions().subscribe({
      next: (res) => { if (res.success) this.permissions = res.data; }
    });
    this.roleService.getRoles().subscribe({
      next: (res) => { if (res.success) this.roles = res.data; }
    });
  }

  onRoleChange() {
    this.successMsg = '';
    this.errorMsg = '';
    this.selectedRole = this.roles.find(r => r.id === this.selectedRoleId) || null;
    this.selectedPermIds.clear();
    if (this.selectedRole) {
      for (const permName of this.selectedRole.permissions) {
        const found = this.permissions.find(p => p.name === permName);
        if (found) this.selectedPermIds.add(found.id);
      }
    }
  }

  isPermissionSelected(permId: number): boolean {
    return this.selectedPermIds.has(permId);
  }

  togglePermission(permId: number) {
    if (this.selectedPermIds.has(permId)) {
      this.selectedPermIds.delete(permId);
    } else {
      this.selectedPermIds.add(permId);
    }
  }

  getSelectedCount(): number {
    return this.selectedPermIds.size;
  }

  savePermissions() {
    if (!this.selectedRole) return;
    this.successMsg = '';
    this.errorMsg = '';

    this.roleService.updateRolePermissions(this.selectedRole.id, [...this.selectedPermIds]).subscribe({
      next: (res) => {
        if (res.success) {
          this.successMsg = `Permissions updated for ${this.selectedRole!.name}`;
          this.roleService.getRoles().subscribe({
            next: (r) => {
              if (r.success) {
                this.roles = r.data;
                this.onRoleChange();
              }
            }
          });
        } else {
          this.errorMsg = res.message || 'Failed to update permissions';
        }
      },
      error: (err) => {
        this.errorMsg = err.error?.message || 'Failed to update permissions';
      }
    });
  }
}
