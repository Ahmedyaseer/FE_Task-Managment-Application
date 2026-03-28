import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgFor, NgIf, NgClass, DatePipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { TaskService } from '../../core/services/task.service';
import { EmployeeService } from '../../core/services/employee.service';
import { DepartmentService } from '../../core/services/department.service';
import { Task, Employee, Department, QueryParams, TaskStatus } from '../../core/models/task.model';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { SearchFilterComponent, SearchFilterState } from '../../shared/components/search-filter.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [FormsModule, NgFor, NgIf, NgClass, DatePipe, ConfirmDialogComponent, SearchFilterComponent],
  template: `
    <div class="container mt-4">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3>Tasks</h3>
        <button class="btn btn-primary" *ngIf="authService.hasPermission('Task.Create')" (click)="openCreateModal()">+ New Task</button>
      </div>

      <app-search-filter
        [sortOptions]="[{value:'id',label:'ID'},{value:'title',label:'Title'},{value:'createdAt',label:'Created'},{value:'taskStatusId',label:'Status'},{value:'departmentId',label:'Department'}]"
        filterLabel="Status"
        [filterOptions]="[{value:'1',label:'Pending'},{value:'2',label:'In Progress'},{value:'3',label:'Completed'},{value:'4',label:'Cancelled'}]"
        secondFilterLabel="Department"
        [secondFilterOptions]="departmentFilterOptions"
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
              <th>Title</th>
              <th>Department</th>
              <th>Assigned To</th>
              <th>Status</th>
              <th>Created By</th>
              <th>Updated By</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let task of tasks">
              <td>{{ task.id }}</td>
              <td>{{ task.title }}</td>
              <td>{{ task.departmentName }}</td>
              <td>{{ task.assignedToName }}</td>
              <td>
                <span class="badge" [ngClass]="getStatusBadge(task.taskStatusId)">
                  {{ task.statusName }}
                </span>
              </td>
              <td>{{ task.createdBy || '-' }}</td>
              <td>{{ task.updatedBy || '-' }}</td>
              <td>
                <button class="btn btn-sm btn-outline-primary me-1"
                        *ngIf="authService.hasPermission('Task.Update')"
                        (click)="openEditModal(task)">Edit</button>
                <button class="btn btn-sm btn-outline-success me-1"
                        *ngIf="task.taskStatusId !== 3 && task.taskStatusId !== 4 && authService.hasPermission('Task.Complete')"
                        (click)="completeTask(task.id)">Complete</button>
                <button class="btn btn-sm btn-outline-danger"
                        *ngIf="authService.hasPermission('Task.Delete')"
                        (click)="deleteTask(task.id)">Delete</button>
              </td>
            </tr>
            <tr *ngIf="tasks.length === 0">
              <td colspan="9" class="text-center text-muted">No tasks found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="d-flex justify-content-between align-items-center" *ngIf="!loading">
        <span>Page {{ currentPage + 1 }} of {{ totalPages || 1 }} ({{ totalElements }} total)</span>
        <div>
          <button class="btn btn-sm btn-outline-primary me-2" [disabled]="currentPage === 0" (click)="currentPage = currentPage - 1; loadTasks()">Previous</button>
          <button class="btn btn-sm btn-outline-primary" [disabled]="currentPage >= totalPages - 1" (click)="currentPage = currentPage + 1; loadTasks()">Next</button>
        </div>
      </div>
    </div>

    <!-- Create Modal -->
    <div class="modal fade" [class.show]="showCreateModal" [style.display]="showCreateModal ? 'block' : 'none'" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Create Task</h5>
            <button type="button" class="btn-close" (click)="showCreateModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Title *</label>
              <input type="text" class="form-control" [(ngModel)]="createForm.title" required>
            </div>
            <div class="mb-3">
              <label class="form-label">Description</label>
              <textarea class="form-control" [(ngModel)]="createForm.description" rows="3"></textarea>
            </div>
            <div class="mb-3">
              <label class="form-label">Department *</label>
              <select class="form-select" [(ngModel)]="createForm.departmentId">
                <option [ngValue]="0" disabled>Select department</option>
                <option *ngFor="let dept of departments" [ngValue]="dept.id">
                  {{ dept.name }}
                </option>
              </select>
            </div>
            <div class="mb-3">
              <label class="form-label">Assigned To</label>
              <select class="form-select" [(ngModel)]="createForm.assignedToId">
                <option [ngValue]="0" disabled>Select employee</option>
                <option *ngFor="let emp of employees" [ngValue]="emp.id">
                  {{ emp.firstName }} {{ emp.lastName }}
                </option>
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="showCreateModal = false">Cancel</button>
            <button class="btn btn-primary" (click)="createTask()" [disabled]="!createForm.title || !createForm.departmentId">Create</button>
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
            <h5 class="modal-title">Edit Task</h5>
            <button type="button" class="btn-close" (click)="showEditModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Title</label>
              <input type="text" class="form-control" [(ngModel)]="editForm.title">
            </div>
            <div class="mb-3">
              <label class="form-label">Description</label>
              <textarea class="form-control" [(ngModel)]="editForm.description" rows="3"></textarea>
            </div>
            <div class="mb-3">
              <label class="form-label">Department</label>
              <select class="form-select" [(ngModel)]="editForm.departmentId">
                <option *ngFor="let dept of departments" [ngValue]="dept.id">
                  {{ dept.name }}
                </option>
              </select>
            </div>
            <div class="mb-3">
              <label class="form-label">Assigned To</label>
              <select class="form-select" [(ngModel)]="editForm.assignedToId">
                <option *ngFor="let emp of employees" [ngValue]="emp.id">
                  {{ emp.firstName }} {{ emp.lastName }}
                </option>
              </select>
            </div>
            <div class="mb-3">
              <label class="form-label">Status</label>
              <select class="form-select" [(ngModel)]="editForm.taskStatusId">
                <option [ngValue]="1">Pending</option>
                <option [ngValue]="2">In Progress</option>
                <option [ngValue]="3">Completed</option>
                <option [ngValue]="4">Cancelled</option>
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
      title="Delete Task"
      message="Are you sure you want to delete this task? This action cannot be undone."
      (confirmed)="confirmDelete()"
      (cancelled)="showDeleteConfirm = false">
    </app-confirm-dialog>
  `,
  styles: [`
    .modal.show { display: block; }
  `]
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  employees: Employee[] = [];
  departments: Department[] = [];
  departmentFilterOptions: { value: string; label: string }[] = [];

  currentPage = 0;
  pageSize = 5;
  totalElements = 0;
  totalPages = 0;

  sortBy = 'id';
  sortDirection = 'asc';
  globalSearch = '';
  statusFilter = '';
  departmentFilter = '';

  showCreateModal = false;
  showEditModal = false;
  showDeleteConfirm = false;
  deleteTargetId = 0;

  createForm = { title: '', description: '', assignedToId: 0, departmentId: 0 };
  editForm = { id: 0, title: '', description: '', assignedToId: 0, taskStatusId: 1, departmentId: 0 };

  loading = false;
  error = '';

  constructor(
    private taskService: TaskService,
    private employeeService: EmployeeService,
    private departmentService: DepartmentService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.loadEmployees();
    this.loadDepartments();
    this.loadTasks();
  }

  loadEmployees() {
    this.employeeService.getAll().subscribe({
      next: (res) => {
        if (res.success) this.employees = res.data;
      }
    });
  }

  loadDepartments() {
    this.departmentService.getAll().subscribe({
      next: (res) => {
        if (res.success) {
          this.departments = res.data;
          this.departmentFilterOptions = res.data.map(d => ({ value: d.id.toString(), label: d.name }));
        }
      }
    });
  }

  onFilterSearch(state: SearchFilterState) {
    this.globalSearch = state.globalSearch;
    this.statusFilter = state.extraFilter;
    this.departmentFilter = state.secondExtraFilter;
    this.sortBy = state.sortBy;
    this.sortDirection = state.sortDirection;
    this.pageSize = state.pageSize;
    this.currentPage = 0;
    this.loadTasks();
  }

  loadTasks() {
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

    if (this.statusFilter) {
      params.filters!.push({ field: 'taskStatusId', operator: 'EQUALS', value: this.statusFilter });
    }
    if (this.departmentFilter) {
      params.filters!.push({ field: 'departmentId', operator: 'EQUALS', value: this.departmentFilter });
    }

    this.taskService.getFiltered(params).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) {
          this.tasks = res.data.content;
          this.totalElements = res.data.totalElements;
          this.totalPages = res.data.totalPages;
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Failed to load tasks';
      }
    });
  }

  getStatusBadge(statusId: number): string {
    switch (statusId) {
      case TaskStatus.Pending: return 'bg-warning text-dark';
      case TaskStatus.InProgress: return 'bg-info text-dark';
      case TaskStatus.Completed: return 'bg-success';
      case TaskStatus.Cancelled: return 'bg-secondary';
      default: return 'bg-light text-dark';
    }
  }

  openCreateModal() {
    this.createForm = { title: '', description: '', assignedToId: 0, departmentId: 0 };
    this.showCreateModal = true;
  }

  createTask() {
    this.taskService.create(this.createForm).subscribe({
      next: (res) => {
        if (res.success) {
          this.showCreateModal = false;
          this.loadTasks();
        }
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to create task';
      }
    });
  }

  openEditModal(task: Task) {
    this.editForm = {
      id: task.id,
      title: task.title,
      description: task.description,
      assignedToId: task.assignedToId,
      taskStatusId: task.taskStatusId,
      departmentId: task.departmentId
    };
    this.showEditModal = true;
  }

  saveEdit() {
    const { id, ...updateData } = this.editForm;
    this.taskService.update(id, updateData).subscribe({
      next: (res) => {
        if (res.success) {
          this.showEditModal = false;
          this.loadTasks();
        }
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to update task';
      }
    });
  }

  completeTask(id: number) {
    this.taskService.complete(id).subscribe({
      next: (res) => {
        if (res.success) this.loadTasks();
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to complete task';
      }
    });
  }

  deleteTask(id: number) {
    this.deleteTargetId = id;
    this.showDeleteConfirm = true;
  }

  confirmDelete() {
    this.showDeleteConfirm = false;
    this.taskService.delete(this.deleteTargetId).subscribe({
      next: (res) => {
        if (res.success) this.loadTasks();
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to delete task';
      }
    });
  }
}
