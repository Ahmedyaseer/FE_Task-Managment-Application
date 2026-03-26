export interface UserInfo {
  id: number;
  userName: string;
  email: string;
  employeeId: number;
  employeeName: string;
  roles: string[];
}

export interface CreateUser {
  userName: string;
  password: string;
  email: string;
  employeeId: number;
  roleId: number;
}

export interface UpdateUser {
  email?: string;
  password?: string;
  roleId?: number;
}
