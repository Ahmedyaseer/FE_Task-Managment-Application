import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgFor, NgIf } from '@angular/common';
import { EmployeeService } from '../../core/services/employee.service';
import { DepartmentService } from '../../core/services/department.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { SearchFilterComponent, SearchFilterState } from '../../shared/components/search-filter.component';
import { Employee, Department, QueryParams } from '../../core/models/task.model';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [FormsModule, NgFor, NgIf, ConfirmDialogComponent, SearchFilterComponent],
  template: `
    <div class="container mt-4">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3>Employees</h3>
        <button class="btn btn-primary" (click)="openCreateModal()">+ New Employee</button>
      </div>

      <app-search-filter
        [sortOptions]="[{value:'id',label:'ID'},{value:'firstname',label:'First Name'},{value:'lastname',label:'Last Name'},{value:'department',label:'Department'}]"
        filterLabel="Department"
        [filterOptions]="departmentFilterOptions"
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
              <th>First Name</th>
              <th>Last Name</th>
              <th>Job Title</th>
              <th>Department</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let emp of employees">
              <td>{{ emp.id }}</td>
              <td>{{ emp.firstName }}</td>
              <td>{{ emp.lastName }}</td>
              <td>{{ emp.jobTitle }}</td>
              <td>{{ emp.departmentName }}</td>
              <td>
                <button class="btn btn-sm btn-outline-primary me-1" (click)="openEditModal(emp)">Edit</button>
                <button class="btn btn-sm btn-outline-danger" (click)="deleteEmployee(emp.id)">Delete</button>
              </td>
            </tr>
            <tr *ngIf="employees.length === 0">
              <td colspan="6" class="text-center text-muted">No employees found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="d-flex justify-content-between align-items-center" *ngIf="!loading">
        <span>Page {{ currentPage + 1 }} of {{ totalPages || 1 }} ({{ totalElements }} total)</span>
        <div>
          <button class="btn btn-sm btn-outline-primary me-2" [disabled]="currentPage === 0" (click)="currentPage = currentPage - 1; loadEmployees()">Previous</button>
          <button class="btn btn-sm btn-outline-primary" [disabled]="currentPage >= totalPages - 1" (click)="currentPage = currentPage + 1; loadEmployees()">Next</button>
        </div>
      </div>
    </div>

    <!-- Create Modal -->
    <div class="modal fade" [class.show]="showCreateModal" [style.display]="showCreateModal ? 'block' : 'none'" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Create Employee</h5>
            <button type="button" class="btn-close" (click)="showCreateModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">First Name *</label>
              <input type="text" class="form-control" [(ngModel)]="createForm.firstName" required>
            </div>
            <div class="mb-3">
              <label class="form-label">Last Name *</label>
              <input type="text" class="form-control" [(ngModel)]="createForm.lastName" required>
            </div>
            <div class="mb-3">
              <label class="form-label">Job Title</label>
              <input type="text" class="form-control" [(ngModel)]="createForm.jobTitle">
            </div>
            <div class="mb-3">
              <label class="form-label">Department</label>
              <select class="form-select" [(ngModel)]="createForm.departmentId">
                <option [ngValue]="0" disabled>Select department</option>
                <option *ngFor="let dept of departments" [ngValue]="dept.id">
                  {{ dept.name }}
                </option>
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="showCreateModal = false">Cancel</button>
            <button class="btn btn-primary" (click)="createEmployee()"
                    [disabled]="!createForm.firstName || !createForm.lastName">Create</button>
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
            <h5 class="modal-title">Edit Employee</h5>
            <button type="button" class="btn-close" (click)="showEditModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">First Name *</label>
              <input type="text" class="form-control" [(ngModel)]="editForm.firstName" required>
            </div>
            <div class="mb-3">
              <label class="form-label">Last Name *</label>
              <input type="text" class="form-control" [(ngModel)]="editForm.lastName" required>
            </div>
            <div class="mb-3">
              <label class="form-label">Job Title</label>
              <input type="text" class="form-control" [(ngModel)]="editForm.jobTitle">
            </div>
            <div class="mb-3">
              <label class="form-label">Department</label>
              <select class="form-select" [(ngModel)]="editForm.departmentId">
                <option [ngValue]="0" disabled>Select department</option>
                <option *ngFor="let dept of departments" [ngValue]="dept.id">
                  {{ dept.name }}
                </option>
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="showEditModal = false">Cancel</button>
            <button class="btn btn-primary" (click)="saveEdit()"
                    [disabled]="!editForm.firstName || !editForm.lastName">Save</button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop fade show" *ngIf="showEditModal"></div>

    <app-confirm-dialog
      [visible]="showDeleteConfirm"
      title="Delete Employee"
      message="Are you sure you want to delete this employee?"
      (confirmed)="confirmDelete()"
      (cancelled)="showDeleteConfirm = false">
    </app-confirm-dialog>
  `,
  styles: [`
    .modal.show { display: block; }
  `]
})
export class EmployeeListComponent implements OnInit {
  employees: Employee[] = [];
  departments: Department[] = [];

  currentPage = 0;
  pageSize = 5;
  totalElements = 0;
  totalPages = 0;

  sortBy = 'id';
  sortDirection = 'asc';
  globalSearch = '';
  departmentFilter = '';

  showCreateModal = false;
  showEditModal = false;

  createForm = { firstName: '', lastName: '', jobTitle: '', departmentId: 0 };
  editForm = { id: 0, firstName: '', lastName: '', jobTitle: '', departmentId: 0 };

  loading = false;
  error = '';
  showDeleteConfirm = false;
  deleteTargetId = 0;

  constructor(
    private employeeService: EmployeeService,
    private departmentService: DepartmentService
  ) {}

  ngOnInit() {
    this.loadEmployees();
    this.loadDepartments();
  }

  get departmentFilterOptions() {
    return this.departments.map(d => ({ value: d.id.toString(), label: d.name }));
  }

  onFilterSearch(state: SearchFilterState) {
    this.globalSearch = state.globalSearch;
    this.departmentFilter = state.extraFilter;
    this.sortBy = state.sortBy;
    this.sortDirection = state.sortDirection;
    this.pageSize = state.pageSize;
    this.currentPage = 0;
    this.loadEmployees();
  }

  loadEmployees() {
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
    if (this.departmentFilter) {
      params.filters = [{ field: 'departmentId', operator: 'EQUALS', value: this.departmentFilter }];
    }
    this.employeeService.getFiltered(params).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) {
          this.employees = res.data.content;
          this.totalElements = res.data.totalElements;
          this.totalPages = res.data.totalPages;
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Failed to load employees';
      }
    });
  }

  loadDepartments() {
    this.departmentService.getAll().subscribe({
      next: (res) => {
        if (res.success) this.departments = res.data;
      }
    });
  }

  openCreateModal() {
    this.createForm = { firstName: '', lastName: '', jobTitle: '', departmentId: 0 };
    this.showCreateModal = true;
  }

  createEmployee() {
    this.employeeService.create(this.createForm).subscribe({
      next: (res) => {
        if (res.success) {
          this.showCreateModal = false;
          this.loadEmployees();
        }
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to create employee';
      }
    });
  }

  openEditModal(emp: Employee) {
    this.editForm = {
      id: emp.id,
      firstName: emp.firstName,
      lastName: emp.lastName,
      jobTitle: emp.jobTitle,
      departmentId: emp.departmentId
    };
    this.showEditModal = true;
  }

  saveEdit() {
    const { id, ...updateData } = this.editForm;
    this.employeeService.update(id, updateData).subscribe({
      next: (res) => {
        if (res.success) {
          this.showEditModal = false;
          this.loadEmployees();
        }
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to update employee';
      }
    });
  }

  deleteEmployee(id: number) {
    this.deleteTargetId = id;
    this.showDeleteConfirm = true;
  }

  confirmDelete() {
    this.showDeleteConfirm = false;
    this.employeeService.delete(this.deleteTargetId).subscribe({
      next: (res) => {
        if (res.success) this.loadEmployees();
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to delete employee';
      }
    });
  }
}
