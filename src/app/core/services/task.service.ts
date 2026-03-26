import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/auth.model';
import {
  Task,
  CreateTask,
  UpdateTask,
  PagedResponse,
  QueryParams,
} from '../models/task.model';
import { API_BASE_URL } from '../constants/api';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly API_URL = `${API_BASE_URL}/tasks`;

  constructor(private http: HttpClient) {}

  getFiltered(
    queryParams: QueryParams
  ): Observable<ApiResponse<PagedResponse<Task>>> {
    return this.http.post<ApiResponse<PagedResponse<Task>>>(
      `${this.API_URL}/filter`,
      queryParams
    );
  }

  getById(id: number): Observable<ApiResponse<Task>> {
    return this.http.get<ApiResponse<Task>>(`${this.API_URL}/${id}`);
  }

  create(task: CreateTask): Observable<ApiResponse<Task>> {
    return this.http.post<ApiResponse<Task>>(this.API_URL, task);
  }

  update(id: number, task: UpdateTask): Observable<ApiResponse<Task>> {
    return this.http.put<ApiResponse<Task>>(`${this.API_URL}/${id}`, task);
  }

  complete(id: number): Observable<ApiResponse<Task>> {
    return this.http.put<ApiResponse<Task>>(
      `${this.API_URL}/${id}/complete`,
      {}
    );
  }

  delete(id: number): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(`${this.API_URL}/${id}`);
  }
}
