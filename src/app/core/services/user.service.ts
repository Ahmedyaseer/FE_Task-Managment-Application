import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/auth.model';
import { PagedResponse, QueryParams } from '../models/task.model';
import { UserInfo, CreateUser, UpdateUser } from '../models/user.model';
import { API_BASE_URL } from '../constants/api';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly API_URL = `${API_BASE_URL}/users`;
  constructor(private http: HttpClient) {}

  getAll(): Observable<ApiResponse<UserInfo[]>> {
    return this.http.get<ApiResponse<UserInfo[]>>(this.API_URL);
  }
  getFiltered(params: QueryParams): Observable<ApiResponse<PagedResponse<UserInfo>>> {
    return this.http.post<ApiResponse<PagedResponse<UserInfo>>>(`${this.API_URL}/filter`, params);
  }
  create(dto: CreateUser): Observable<ApiResponse<UserInfo>> {
    return this.http.post<ApiResponse<UserInfo>>(this.API_URL, dto);
  }
  update(id: number, dto: UpdateUser): Observable<ApiResponse<UserInfo>> {
    return this.http.put<ApiResponse<UserInfo>>(`${this.API_URL}/${id}`, dto);
  }
  delete(id: number): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(`${this.API_URL}/${id}`);
  }
}
