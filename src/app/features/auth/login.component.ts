import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, NgIf],
  template: `
    <div class="container d-flex justify-content-center align-items-center" style="min-height: 100vh;">
      <div class="card shadow" style="width: 400px;">
        <div class="card-body p-4">
          <h3 class="card-title text-center mb-4">TMA Login</h3>

          <div class="alert alert-danger" *ngIf="error">{{ error }}</div>

          <div class="mb-3">
            <label class="form-label">Username</label>
            <input type="text" class="form-control" [(ngModel)]="username" name="username" placeholder="Enter username">
          </div>

          <div class="mb-3">
            <label class="form-label">Password</label>
            <input type="password" class="form-control" [(ngModel)]="password" name="password" placeholder="Enter password">
          </div>

          <button class="btn btn-primary w-100" (click)="login()" [disabled]="loading">
            <span *ngIf="loading" class="spinner-border spinner-border-sm me-2"></span>
            Login
          </button>

          <div class="mt-3 text-muted" style="font-size: 0.85rem;">
            <strong>Test credentials:</strong>
            <table class="table table-sm table-borderless mt-1 mb-0">
              <tr><td>Admin</td><td>alice.johnson / Admin&#64;123</td></tr>
              <tr><td>Manager</td><td>bob.smith / Manager&#64;123</td></tr>
              <tr><td>Employee</td><td>carol.williams / Employee&#64;123</td></tr>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class LoginComponent {
  username = '';
  password = '';
  loading = false;
  error = '';

  constructor(private authService: AuthService, private router: Router) {}

  login() {
    this.loading = true;
    this.error = '';
    this.authService.login({ userName: this.username, password: this.password }).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) {
          this.router.navigate(['/dashboard']);
        } else {
          this.error = res.message || 'Login failed';
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Login failed. Please try again.';
      }
    });
  }
}
