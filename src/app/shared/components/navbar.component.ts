import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AsyncPipe, NgIf, UpperCasePipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, AsyncPipe, NgIf, UpperCasePipe],
  template: `
    <nav class="navbar navbar-expand-lg" *ngIf="authService.currentUser$ | async as user">
      <div class="container">
        <a class="navbar-brand" routerLink="/dashboard">
          <span class="brand-icon">T</span>
          <span class="brand-text">TMA</span>
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav me-auto">
            <li class="nav-item">
              <a class="nav-link" routerLink="/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Dashboard</a>
            </li>
            <li class="nav-item" *ngIf="authService.hasPermission('Task.Read')">
              <a class="nav-link" routerLink="/tasks" routerLinkActive="active">Tasks</a>
            </li>
            <li class="nav-item" *ngIf="authService.hasPermission('User.Manage')">
              <a class="nav-link" routerLink="/departments" routerLinkActive="active">Departments</a>
            </li>
            <li class="nav-item" *ngIf="authService.hasPermission('User.Manage')">
              <a class="nav-link" routerLink="/employees" routerLinkActive="active">Employees</a>
            </li>
            <li class="nav-item" *ngIf="authService.hasPermission('User.Manage')">
              <a class="nav-link" routerLink="/users" routerLinkActive="active">Users</a>
            </li>
            <li class="nav-item" *ngIf="authService.hasPermission('User.Manage')">
              <a class="nav-link" routerLink="/roles" routerLinkActive="active">Roles</a>
            </li>
          </ul>
          <div class="d-flex align-items-center gap-3">
            <div class="user-pill">
              <span class="avatar">{{ user.userName.charAt(0) | uppercase }}</span>
              <span class="user-name">{{ user.userName }}</span>
              <span class="user-role">{{ user.role }}</span>
            </div>
            <button class="btn btn-outline-light btn-sm" (click)="authService.logout()">Logout</button>
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    nav {
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
      padding: 0.5rem 0;
    }
    .brand-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px; height: 32px;
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      border-radius: 8px;
      color: #fff;
      font-weight: 700;
      font-size: 0.9rem;
      margin-right: 0.5rem;
    }
    .brand-text {
      font-weight: 700;
      font-size: 1.15rem;
      color: #fff;
      letter-spacing: 0.02em;
    }
    .nav-link {
      color: rgba(255, 255, 255, 0.6) !important;
      font-weight: 500;
      font-size: 0.9rem;
      padding: 0.5rem 0.85rem !important;
      border-radius: 6px;
      transition: all 0.15s ease;
    }
    .nav-link:hover {
      color: #fff !important;
      background: rgba(255, 255, 255, 0.08);
    }
    .nav-link.active {
      color: #fff !important;
      background: rgba(59, 130, 246, 0.25);
    }
    .user-pill {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: rgba(255, 255, 255, 0.08);
      border-radius: 24px;
      padding: 0.3rem 0.75rem 0.3rem 0.3rem;
    }
    .avatar {
      width: 30px; height: 30px;
      background: linear-gradient(135deg, #3b82f6, #6366f1);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-weight: 600;
      font-size: 0.8rem;
    }
    .user-name {
      color: #fff;
      font-weight: 500;
      font-size: 0.85rem;
    }
    .user-role {
      color: rgba(255, 255, 255, 0.45);
      font-size: 0.75rem;
    }
    .navbar-toggler {
      border-color: rgba(255, 255, 255, 0.15);
    }
  `]
})
export class NavbarComponent {
  constructor(public authService: AuthService) {}
}
