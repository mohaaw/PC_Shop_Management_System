import api from './api';

export interface Employee {
  id: string;
  userId: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  position: string | null;
  department: string | null;
  hireDate: Date | null;
  salary: number | null;
  commissionRate: number;
  status: 'active' | 'inactive' | 'suspended' | 'terminated';
  createdAt: Date;
  updatedAt: Date;
  user?: {
    email: string;
    role: string;
    isActive: boolean;
    lastLoginAt: Date | null;
  };
  _count?: {
    sales: number;
    tasks: number;
    commissions: number;
  };
}

export interface CreateEmployeeDto {
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  position?: string;
  department?: string;
  hireDate?: string;
  salary?: number;
  commissionRate?: number;
}

export interface UpdateEmployeeDto {
  employeeCode?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  position?: string;
  department?: string;
  hireDate?: string;
  salary?: number;
  commissionRate?: number;
  status?: string;
}

export interface EmployeesQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  email?: string;
  position?: string;
  department?: string;
  status?: 'active' | 'inactive' | 'suspended' | 'terminated';
}

export interface Attendance {
  id: string;
  employeeId: string;
  date: Date;
  clockIn: Date;
  clockOut: Date | null;
  status: 'present' | 'absent' | 'late' | 'leave';
  notes: string | null;
  createdAt: Date;
}

export interface Task {
  id: string;
  employeeId: string;
  title: string;
  description: string | null;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  dueDate: Date | null;
  completedAt: Date | null;
  createdAt: Date;
}

export interface Commission {
  id: string;
  employeeId: string;
  saleId: string;
  amount: number;
  isPaid: boolean;
  paidAt: Date | null;
  createdAt: Date;
  sale?: {
    invoiceNumber: string;
    totalAmount: number;
    createdAt: Date;
  };
}

export interface EmployeeStatistics {
  employeeId: string;
  name: string;
  position: string | null;
  department: string | null;
  sales: {
    total: number;
    revenue: number;
    averageOrderValue: number;
  };
  commissions: {
    total: number;
    paid: number;
    pending: number;
  };
  attendance: {
    present: number;
    absent: number;
    late: number;
    leave: number;
  };
  tasks: {
    pending: number;
    in_progress: number;
    completed: number;
    cancelled: number;
  };
}

export interface CreateTaskDto {
  employeeId: string;
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
}

class EmployeeService {
  /**
   * Get all employees with pagination and filters
   */
  async getEmployees(params: EmployeesQueryParams = {}) {
    const response = await api.get('/employees', { params });
    return response.data;
  }

  /**
   * Get employee by ID
   */
  async getEmployee(id: string): Promise<Employee> {
    const response = await api.get(`/employees/${id}`);
    return response.data;
  }

  /**
   * Search employees
   */
  async searchEmployees(query: string, limit: number = 10) {
    const response = await api.get('/employees/search', {
      params: { q: query, limit },
    });
    return response.data;
  }

  /**
   * Get today's attendance
   */
  async getTodayAttendance() {
    const response = await api.get('/employees/today/attendance');
    return response.data;
  }

  /**
   * Get employee statistics
   */
  async getStatistics(
    employeeId: string,
    startDate?: string,
    endDate?: string,
  ): Promise<EmployeeStatistics> {
    const response = await api.get(`/employees/${employeeId}/statistics`, {
      params: { startDate, endDate },
    });
    return response.data;
  }

  /**
   * Get employee attendance records
   */
  async getAttendance(
    employeeId: string,
    startDate?: string,
    endDate?: string,
    page: number = 1,
    limit: number = 30,
  ) {
    const response = await api.get(`/employees/${employeeId}/attendance`, {
      params: { startDate, endDate, page, limit },
    });
    return response.data;
  }

  /**
   * Get employee tasks
   */
  async getTasks(
    employeeId: string,
    status?: string,
    page: number = 1,
    limit: number = 20,
  ) {
    const response = await api.get(`/employees/${employeeId}/tasks`, {
      params: { status, page, limit },
    });
    return response.data;
  }

  /**
   * Get employee commissions
   */
  async getCommissions(
    employeeId: string,
    isPaid?: boolean,
    page: number = 1,
    limit: number = 20,
  ) {
    const response = await api.get(`/employees/${employeeId}/commissions`, {
      params: { isPaid, page, limit },
    });
    return response.data;
  }

  /**
   * Create a new employee
   */
  async createEmployee(data: CreateEmployeeDto): Promise<Employee> {
    const response = await api.post('/employees', data);
    return response.data;
  }

  /**
   * Update an employee
   */
  async updateEmployee(
    id: string,
    data: UpdateEmployeeDto,
  ): Promise<Employee> {
    const response = await api.put(`/employees/${id}`, data);
    return response.data;
  }

  /**
   * Delete an employee
   */
  async deleteEmployee(id: string): Promise<Employee> {
    const response = await api.delete(`/employees/${id}`);
    return response.data;
  }

  /**
   * Clock in an employee
   */
  async clockIn(employeeId: string, notes?: string): Promise<Attendance> {
    const response = await api.post(`/employees/${employeeId}/clock-in`, null, {
      params: { notes },
    });
    return response.data;
  }

  /**
   * Clock out an employee
   */
  async clockOut(employeeId: string, notes?: string): Promise<Attendance> {
    const response = await api.post(`/employees/${employeeId}/clock-out`, null, {
      params: { notes },
    });
    return response.data;
  }

  /**
   * Create a task for an employee
   */
  async createTask(data: CreateTaskDto): Promise<Task> {
    const response = await api.post('/employees/tasks', data);
    return response.data;
  }

  /**
   * Update a task
   */
  async updateTask(taskId: string, data: UpdateTaskDto): Promise<Task> {
    const response = await api.put(`/employees/tasks/${taskId}`, data);
    return response.data;
  }

  /**
   * Calculate commission for a sale
   */
  async calculateCommission(employeeId: string, saleId: string) {
    const response = await api.post(
      `/employees/${employeeId}/commissions/calculate/${saleId}`,
    );
    return response.data;
  }

  /**
   * Create commission record for a sale
   */
  async createCommission(employeeId: string, saleId: string) {
    const response = await api.post(
      `/employees/${employeeId}/commissions/${saleId}`,
    );
    return response.data;
  }

  /**
   * Mark commission as paid
   */
  async markCommissionAsPaid(commissionId: string) {
    const response = await api.post(
      `/employees/commissions/${commissionId}/mark-paid`,
    );
    return response.data;
  }

  /**
   * Get pending commissions for payroll
   */
  async getPendingCommissionsForPayroll(employeeId?: string) {
    const response = await api.get('/employees/commissions/pending/payroll', {
      params: { employeeId },
    });
    return response.data;
  }
}

export const employeeService = new EmployeeService();
