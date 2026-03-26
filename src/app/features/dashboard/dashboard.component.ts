import { Component, OnInit } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TaskService } from '../../core/services/task.service';
import { EmployeeService } from '../../core/services/employee.service';
import { DepartmentService } from '../../core/services/department.service';
import { Task, TaskStatus } from '../../core/models/task.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgIf, RouterLink],
  template: `
    <div class="container mt-4">

      <!-- Welcome Card -->
      <div class="welcome-card mb-4">
        <div class="welcome-content">
          <h3 class="welcome-title">Task Management System</h3>
          <p class="welcome-sub">Welcome, <strong>{{ user?.userName }}</strong> ({{ user?.role }})</p>
        </div>
        <div class="welcome-graphic">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
        </div>
      </div>

      <!-- Summary Cards -->
      <div class="row mb-4 g-3">
        <div class="col-md-4">
          <div class="summary-card">
            <div class="summary-icon blue">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z"/></svg>
            </div>
            <div class="summary-value">{{ departmentCount }}</div>
            <div class="summary-label">Total Departments</div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="summary-card">
            <div class="summary-icon green">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
            </div>
            <div class="summary-value">{{ employeeCount }}</div>
            <div class="summary-label">Total Employees</div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="summary-card">
            <div class="summary-icon orange">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM17.99 9l-1.41-1.42-6.59 6.59-2.58-2.57-1.42 1.41 4 3.99z"/></svg>
            </div>
            <div class="summary-value">{{ taskCount }}</div>
            <div class="summary-label">Total Tasks</div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="card mb-4">
        <div class="card-body">
          <h6 class="section-title"><span class="me-2">&#9889;</span>Quick Actions</h6>
          <div class="row g-2">
            <div class="col" *ngIf="authService.hasPermission('Task.Create')">
              <a routerLink="/tasks" class="action-btn btn-action-blue">Tasks</a>
            </div>
            <div class="col" *ngIf="authService.hasPermission('User.Manage')">
              <a routerLink="/departments" class="action-btn btn-action-green">Departments</a>
            </div>
            <div class="col" *ngIf="authService.hasPermission('User.Manage')">
              <a routerLink="/employees" class="action-btn btn-action-orange">Employees</a>
            </div>
            <div class="col" *ngIf="authService.hasPermission('User.Manage')">
              <a routerLink="/users" class="action-btn btn-action-cyan">Users</a>
            </div>
            <div class="col" *ngIf="authService.hasPermission('User.Manage')">
              <a routerLink="/roles" class="action-btn btn-action-purple">Role Permissions</a>
            </div>
          </div>
        </div>
      </div>

      <!-- Task Status Overview -->
      <div class="card">
        <div class="card-body">
          <h6 class="section-title"><span class="me-2">&#128203;</span>Task Status Overview</h6>
          <div class="row g-3">
            <div class="col-6 col-md-3">
              <div class="status-card">
                <div class="status-value text-warning">{{ pendingCount }}</div>
                <div class="status-label">Pending</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="status-card">
                <div class="status-value text-info">{{ inProgressCount }}</div>
                <div class="status-label">In Progress</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="status-card">
                <div class="status-value text-success">{{ completedCount }}</div>
                <div class="status-label">Completed</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="status-card">
                <div class="status-value text-secondary">{{ cancelledCount }}</div>
                <div class="status-label">Cancelled</div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .welcome-card {
      background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
      border-radius: 1rem;
      padding: 1.75rem 2rem;
      color: #fff;
      display: flex;
      justify-content: space-between;
      align-items: center;
      overflow: hidden;
    }
    .welcome-title { font-size: 1.5rem; font-weight: 700; margin-bottom: 0.25rem; }
    .welcome-sub { margin: 0; opacity: 0.8; font-size: 0.95rem; }
    .welcome-graphic { opacity: 0.25; }

    .summary-card {
      background: #fff;
      border-radius: 0.75rem;
      padding: 1.5rem;
      text-align: center;
      border: 1px solid rgba(0,0,0,0.06);
      box-shadow: 0 1px 3px rgba(0,0,0,0.04);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .summary-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 6px 20px rgba(0,0,0,0.08);
    }
    .summary-icon {
      width: 52px; height: 52px;
      border-radius: 12px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 0.75rem;
    }
    .summary-icon.blue { background: #dbeafe; color: #2563eb; }
    .summary-icon.green { background: #dcfce7; color: #16a34a; }
    .summary-icon.orange { background: #fef3c7; color: #f59e0b; }
    .summary-value { font-size: 2rem; font-weight: 700; }
    .summary-label {
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #64748b;
      margin-top: 0.25rem;
    }

    .section-title {
      font-size: 0.95rem;
      font-weight: 700;
      margin-bottom: 1rem;
      color: #1e293b;
    }

    .action-btn {
      display: block;
      text-align: center;
      padding: 0.65rem 1rem;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.85rem;
      text-decoration: none;
      color: #fff;
      transition: opacity 0.15s ease, transform 0.15s ease;
    }
    .action-btn:hover { opacity: 0.9; transform: translateY(-1px); color: #fff; }
    .btn-action-blue { background: #2563eb; }
    .btn-action-green { background: #16a34a; }
    .btn-action-orange { background: #f59e0b; }
    .btn-action-cyan { background: #06b6d4; }
    .btn-action-purple { background: #7c3aed; }

    .status-card {
      background: #fff;
      border-radius: 0.75rem;
      padding: 1.25rem;
      text-align: center;
      border: 1px solid rgba(0,0,0,0.06);
    }
    .status-value { font-size: 2rem; font-weight: 700; }
    .status-label {
      font-size: 0.8rem;
      font-weight: 600;
      color: #64748b;
      margin-top: 0.25rem;
    }
  `]
})
export class DashboardComponent implements OnInit {
  user: any = null;
  departmentCount = 0;
  employeeCount = 0;
  taskCount = 0;
  pendingCount = 0;
  inProgressCount = 0;
  completedCount = 0;
  cancelledCount = 0;

  constructor(
    public authService: AuthService,
    private taskService: TaskService,
    private employeeService: EmployeeService,
    private departmentService: DepartmentService
  ) {}

  ngOnInit() {
    this.user = this.authService.getCurrentUser();
    this.taskService.getFiltered({ page: 0, size: 1000 }).subscribe({
      next: (res) => {
        if (res.success) {
          const tasks: Task[] = res.data.content;
          this.taskCount = res.data.totalElements;
          this.pendingCount = tasks.filter(t => t.taskStatusId === TaskStatus.Pending).length;
          this.inProgressCount = tasks.filter(t => t.taskStatusId === TaskStatus.InProgress).length;
          this.completedCount = tasks.filter(t => t.taskStatusId === TaskStatus.Completed).length;
          this.cancelledCount = tasks.filter(t => t.taskStatusId === TaskStatus.Cancelled).length;
        }
      }
    });

    this.employeeService.getAll().subscribe({
      next: (res) => { if (res.success) this.employeeCount = res.data.length; }
    });

    this.departmentService.getAll().subscribe({
      next: (res) => { if (res.success) this.departmentCount = res.data.length; }
    });
  }
}
