export interface Employee {
  employeeId: string;
  firstName: string;
  lastName: string;
  role: string;
  department: string;
  reportingTo?: string;
}

export interface EmployeeRequest {
  firstname: string;
  lastname: string;
  role: string;
  department: string;
  reportingto?: string;
}

export interface Attendance {
  attendanceId: string;
  employeeId: string;
  dateTimeOfCheckIn: string;
  dateTimeOfCheckOut?: string;
  workedHours?: string;
}

export interface CheckInDto {
  employeeId: string;
  checkIn: string;
}

export interface CheckOutDto {
  employeeId: string;
  checkOut: string;
}

export interface WorkingHoursSummaryDto {
  employeeId: string;
  totalHours: number;
}

export interface Role {
  id: number;
  name: string;
}

export interface Department {
  id: number;
  name: string;
}

export interface User {
  employeeId: string;
  firstName: string;
  lastName: string;
  role: string;
  department: string;
  isAdmin: boolean;
}

export interface LoginCredentials {
  employeeId: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  user?: User;
  token?: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}
