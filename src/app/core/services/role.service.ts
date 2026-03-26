import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/auth.model';
import { Role, Permission } from '../models/role.model';
import { API_BASE_URL } from '../constants/api';

@Injectable({ providedIn: 'root' })
export class RoleService {
  private readonly API_URL = API_BASE_URL;

  constructor(private http: HttpClient) {}

  getRoles(): Observable<ApiResponse<Role[]>> {
    return this.http.get<ApiResponse<Role[]>>(`${this.API_URL}/roles`);
  }

  getPermissions(): Observable<ApiResponse<Permission[]>> {
    return this.http.get<ApiResponse<Permission[]>>(
      `${this.API_URL}/permissions`
    );
  }

  updateRolePermissions(
    roleId: number,
    permissionIds: number[]
  ): Observable<ApiResponse<string>> {
    return this.http.put<ApiResponse<string>>(
      `${this.API_URL}/roles/${roleId}/permissions`,
      { permissionIds }
    );
  }
}
