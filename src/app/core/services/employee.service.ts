import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/auth.model';
import { Employee, CreateEmployee, UpdateEmployee, PagedResponse, QueryParams } from '../models/task.model';
import { API_BASE_URL } from '../constants/api';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private readonly API_URL = `${API_BASE_URL}/employees`;
  constructor(private http: HttpClient) {}

  getAll(): Observable<ApiResponse<Employee[]>> {
    return this.http.get<ApiResponse<Employee[]>>(this.API_URL);
  }
  getFiltered(params: QueryParams): Observable<ApiResponse<PagedResponse<Employee>>> {
    return this.http.post<ApiResponse<PagedResponse<Employee>>>(`${this.API_URL}/filter`, params);
  }
  create(dto: CreateEmployee): Observable<ApiResponse<Employee>> {
    return this.http.post<ApiResponse<Employee>>(this.API_URL, dto);
  }
  update(id: number, dto: UpdateEmployee): Observable<ApiResponse<Employee>> {
    return this.http.put<ApiResponse<Employee>>(`${this.API_URL}/${id}`, dto);
  }
  delete(id: number): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(`${this.API_URL}/${id}`);
  }
}
