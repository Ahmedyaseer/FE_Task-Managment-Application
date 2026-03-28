export const TaskStatus = {
  Pending: 1,
  InProgress: 2,
  Completed: 3,
  Cancelled: 4,
} as const;

export interface Task {
  id: number;
  title: string;
  description: string;
  assignedToId: number;
  assignedToName: string;
  taskStatusId: number;
  statusName: string;
  departmentId: number;
  departmentName: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export interface CreateTask {
  title: string;
  description: string;
  assignedToId: number;
  departmentId: number;
}

export interface UpdateTask {
  title?: string;
  description?: string;
  assignedToId?: number;
  taskStatusId?: number;
  departmentId?: number;
}

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  jobTitle: string;
  departmentName: string;
  departmentId: number;
}

export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  page: number;
}

export interface FilterCriteria {
  field: string;
  operator: string;
  value: string;
}

export interface QueryParams {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: string;
  globalSearch?: string;
  filters?: FilterCriteria[];
}

export interface Department {
  id: number;
  name: string;
}

export interface CreateEmployee {
  firstName: string;
  lastName: string;
  jobTitle: string;
  departmentId: number;
}

export interface UpdateEmployee {
  firstName?: string;
  lastName?: string;
  jobTitle?: string;
  departmentId?: number;
}
