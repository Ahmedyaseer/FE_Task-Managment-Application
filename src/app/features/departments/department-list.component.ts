import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgFor, NgIf } from '@angular/common';
import { DepartmentService } from '../../core/services/department.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { SearchFilterComponent, SearchFilterState } from '../../shared/components/search-filter.component';
import { Department, QueryParams } from '../../core/models/task.model';

@Component({
  selector: 'app-department-list',
  standalone: true,
  imports: [FormsModule, NgFor, NgIf, ConfirmDialogComponent, SearchFilterComponent],
  template: `
    <div class="container mt-4">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3>Departments</h3>
        <button class="btn btn-primary" (click)="openCreate()">+ New Department</button>
      </div>

      <app-search-filter
        [sortOptions]="[{value:'id',label:'ID'},{value:'name',label:'Name'}]"
        (search)="onFilterSearch($event)">
      </app-search-filter>

      <!-- Loading / Error / Success -->
      <div class="alert alert-danger" *ngIf="error">{{ error }}</div>
      <div class="alert alert-success" *ngIf="success">{{ success }}</div>
      <div class="text-center my-3" *ngIf="loading">
        <div class="spinner-border"></div>
      </div>

      <!-- Table -->
      <div class="table-responsive" *ngIf="!loading">
        <table class="table table-striped table-hover">
          <thead class="table-dark">
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let dept of departments">
              <td>{{ dept.id }}</td>
              <td>{{ dept.name }}</td>
              <td>
                <button class="btn btn-sm btn-outline-primary me-1" (click)="openEdit(dept)">Edit</button>
                <button class="btn btn-sm btn-outline-danger" (click)="deleteDept(dept.id)">Delete</button>
              </td>
            </tr>
            <tr *ngIf="departments.length === 0">
              <td colspan="3" class="text-center text-muted">No departments found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="d-flex justify-content-between align-items-center" *ngIf="!loading">
        <span>Page {{ currentPage + 1 }} of {{ totalPages || 1 }} ({{ totalElements }} total)</span>
        <div>
          <button class="btn btn-sm btn-outline-primary me-2" [disabled]="currentPage === 0" (click)="currentPage = currentPage - 1; loadDepartments()">Previous</button>
          <button class="btn btn-sm btn-outline-primary" [disabled]="currentPage >= totalPages - 1" (click)="currentPage = currentPage + 1; loadDepartments()">Next</button>
        </div>
      </div>
    </div>

    <!-- Create Modal -->
    <div class="modal fade" [class.show]="showCreateModal" [style.display]="showCreateModal ? 'block' : 'none'">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Create Department</h5>
            <button type="button" class="btn-close" (click)="showCreateModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Name *</label>
              <input type="text" class="form-control" [(ngModel)]="createName">
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="showCreateModal = false">Cancel</button>
            <button class="btn btn-primary" (click)="create()" [disabled]="!createName">Create</button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop fade show" *ngIf="showCreateModal"></div>

    <!-- Edit Modal -->
    <div class="modal fade" [class.show]="showEditModal" [style.display]="showEditModal ? 'block' : 'none'">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Edit Department</h5>
            <button type="button" class="btn-close" (click)="showEditModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Name</label>
              <input type="text" class="form-control" [(ngModel)]="editName">
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="showEditModal = false">Cancel</button>
            <button class="btn btn-primary" (click)="update()" [disabled]="!editName">Save</button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop fade show" *ngIf="showEditModal"></div>

    <app-confirm-dialog
      [visible]="showDeleteConfirm"
      title="Delete Department"
      message="Are you sure you want to delete this department?"
      (confirmed)="confirmDelete()"
      (cancelled)="showDeleteConfirm = false">
    </app-confirm-dialog>
  `
})
export class DepartmentListComponent implements OnInit {
  departments: Department[] = [];
  showCreateModal = false;
  showEditModal = false;
  createName = '';
  editId = 0;
  editName = '';
  error = '';
  success = '';
  loading = false;
  showDeleteConfirm = false;
  deleteTargetId = 0;

  currentPage = 0;
  pageSize = 5;
  totalElements = 0;
  totalPages = 0;
  sortBy = 'id';
  sortDirection = 'asc';
  globalSearch = '';

  constructor(private deptService: DepartmentService) {}

  ngOnInit() { this.loadDepartments(); }

  onFilterSearch(state: SearchFilterState) {
    this.globalSearch = state.globalSearch;
    this.sortBy = state.sortBy;
    this.sortDirection = state.sortDirection;
    this.pageSize = state.pageSize;
    this.currentPage = 0;
    this.loadDepartments();
  }

  loadDepartments() {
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

    this.deptService.getFiltered(params).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) {
          this.departments = res.data.content;
          this.totalElements = res.data.totalElements;
          this.totalPages = res.data.totalPages;
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Failed to load departments';
      }
    });
  }

  openCreate() { this.createName = ''; this.showCreateModal = true; }

  create() {
    this.deptService.create({ name: this.createName }).subscribe({
      next: (res) => { if (res.success) { this.showCreateModal = false; this.success = 'Department created'; this.loadDepartments(); } },
      error: (err) => { this.error = err.error?.message || 'Failed to create'; }
    });
  }

  openEdit(dept: Department) { this.editId = dept.id; this.editName = dept.name; this.showEditModal = true; }

  update() {
    this.deptService.update(this.editId, { name: this.editName }).subscribe({
      next: (res) => { if (res.success) { this.showEditModal = false; this.success = 'Department updated'; this.loadDepartments(); } },
      error: (err) => { this.error = err.error?.message || 'Failed to update'; }
    });
  }

  deleteDept(id: number) {
    this.deleteTargetId = id;
    this.showDeleteConfirm = true;
  }

  confirmDelete() {
    this.showDeleteConfirm = false;
    this.deptService.delete(this.deleteTargetId).subscribe({
      next: (res) => { if (res.success) { this.success = 'Department deleted'; this.loadDepartments(); } },
      error: (err) => { this.error = err.error?.message || 'Cannot delete — department may have employees'; }
    });
  }
}
