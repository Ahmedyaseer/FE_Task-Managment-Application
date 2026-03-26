import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, tap } from 'rxjs';
import { ApiResponse, LoginRequest, LoginResponse } from '../models/auth.model';
import { API_BASE_URL } from '../constants/api';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API_URL = `${API_BASE_URL}/auth`;
  currentUser$ = new BehaviorSubject<LoginResponse | null>(this.getCurrentUser());

  constructor(private http: HttpClient, private router: Router) {}

  login(credentials: LoginRequest) {
    return this.http
      .post<ApiResponse<LoginResponse>>(`${this.API_URL}/login`, credentials)
      .pipe(
        tap((res) => {
          if (res.success) {
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data));
            this.currentUser$.next(res.data);
          }
        })
      );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUser$.next(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getCurrentUser(): LoginResponse | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  isAdmin(): boolean {
    return this.getCurrentUser()?.role === 'Admin';
  }

  hasPermission(permission: string): boolean {
    return this.getCurrentUser()?.permissions?.includes(permission) ?? false;
  }
}
