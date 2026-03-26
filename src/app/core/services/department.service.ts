import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/auth.model';
import { Department, PagedResponse, QueryParams } from '../models/task.model';
import { API_BASE_URL } from '../constants/api';

@Injectable({ providedIn: 'root' })
export class DepartmentService {
  private readonly API_URL = `${API_BASE_URL}/departments`;
  constructor(private http: HttpClient) {}

  getAll(): Observable<ApiResponse<Department[]>> {
    return this.http.get<ApiResponse<Department[]>>(this.API_URL);
  }
  getFiltered(params: QueryParams): Observable<ApiResponse<PagedResponse<Department>>> {
    return this.http.post<ApiResponse<PagedResponse<Department>>>(`${this.API_URL}/filter`, params);
  }
  create(dto: { name: string }): Observable<ApiResponse<Department>> {
    return this.http.post<ApiResponse<Department>>(this.API_URL, dto);
  }
  update(id: number, dto: { name: string }): Observable<ApiResponse<Department>> {
    return this.http.put<ApiResponse<Department>>(`${this.API_URL}/${id}`, dto);
  }
  delete(id: number): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(`${this.API_URL}/${id}`);
  }
}
