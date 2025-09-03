import type { 
  Employee, 
  EmployeeRequest, 
  Attendance, 
  CheckInDto, 
  CheckOutDto, 
  WorkingHoursSummaryDto,
  ApiResponse,
  LoginCredentials,
  LoginResponse
} from '../types';

const API_BASE_URL = 'http://localhost:8081';

class ApiService {
  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return { data };
    } catch (error) {
      return { 
        error: error instanceof Error ? error.message : 'An unknown error occurred' 
      };
    }
  }

  // Authentication endpoints
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();
      
      if (response.ok) {
        return data;
      } else {
        return {
          success: false,
          message: data.message || 'Login failed'
        };
      }
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Network error'
      };
    }
  }

  // Employee endpoints
  async getAllEmployees(): Promise<ApiResponse<Employee[]>> {
    return this.request<Employee[]>('/employees');
  }

  async addEmployee(employee: EmployeeRequest): Promise<ApiResponse<Employee>> {
    return this.request<Employee>('/employees', {
      method: 'POST',
      body: JSON.stringify(employee),
    });
  }

  async deleteEmployee(employeeId: string): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>(`/employees/${employeeId}`, {
      method: 'DELETE',
    });
  }

  // Attendance endpoints
  async getAllAttendance(): Promise<ApiResponse<Attendance[]>> {
    return this.request<Attendance[]>('/attendance/all');
  }

  async checkIn(checkInData: CheckInDto): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>('/attendance/checkin', {
      method: 'POST',
      body: JSON.stringify(checkInData),
    });
  }

  async checkOut(checkOutData: CheckOutDto): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>('/attendance/checkout', {
      method: 'PUT',
      body: JSON.stringify(checkOutData),
    });
  }

  async getWorkingHoursSummary(
    fromDate: string, 
    toDate: string
  ): Promise<ApiResponse<WorkingHoursSummaryDto[]>> {
    return this.request<WorkingHoursSummaryDto[]>(
      `/attendance/summary?fromDate=${fromDate}&toDate=${toDate}`
    );
  }
}

export const apiService = new ApiService();
export default apiService;
