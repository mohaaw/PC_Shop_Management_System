import api from './api';

const BASE_URL = '/api/expenses';

export interface Expense {
  id: string;
  expenseNumber: string;
  categoryId: string;
  category: { id: string; name: string; code: string };
  vendor?: string;
  amount: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: string;
  expenseDate: string;
  dueDate?: string;
  paidDate?: string;
  status: string;
  description: string;
  receiptUrl?: string;
  recurring: boolean;
  recurringPattern?: string;
  tags?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseCategory {
  id: string;
  name: string;
  code: string;
  parentCategoryId?: string;
  parent?: ExpenseCategory;
  children?: ExpenseCategory[];
  description?: string;
  isActive: boolean;
  budgetAmount?: number;
  budgetPeriod?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseQueryParams {
  page?: number;
  limit?: number;
  categoryId?: string;
  status?: string;
  paymentMethod?: string;
  startDate?: string;
  endDate?: string;
  recurring?: boolean;
  query?: string;
}

export const expensesService = {
  // Categories
  async getCategories() {
    const response = await api.get(`${BASE_URL}/categories`);
    return response.data;
  },

  async getCategory(id: string) {
    const response = await api.get(`${BASE_URL}/categories/${id}`);
    return response.data;
  },

  async createCategory(data: Partial<ExpenseCategory>) {
    const response = await api.post(`${BASE_URL}/categories`, data);
    return response.data;
  },

  async updateCategory(id: string, data: Partial<ExpenseCategory>) {
    const response = await api.put(`${BASE_URL}/categories/${id}`, data);
    return response.data;
  },

  async deleteCategory(id: string) {
    const response = await api.delete(`${BASE_URL}/categories/${id}`);
    return response.data;
  },

  // Expenses
  async findAll(params?: ExpenseQueryParams) {
    const response = await api.get(BASE_URL, { params });
    return response.data;
  },

  async findOne(id: string) {
    const response = await api.get(`${BASE_URL}/${id}`);
    return response.data;
  },

  async findByNumber(expenseNumber: string) {
    const response = await api.get(`${BASE_URL}/number/${expenseNumber}`);
    return response.data;
  },

  async create(data: Partial<Expense>) {
    const response = await api.post(BASE_URL, data);
    return response.data;
  },

  async update(id: string, data: Partial<Expense>) {
    const response = await api.put(`${BASE_URL}/${id}`, data);
    return response.data;
  },

  async approve(id: string) {
    const response = await api.post(`${BASE_URL}/${id}/approve`);
    return response.data;
  },

  async reject(id: string, reason: string) {
    const response = await api.post(`${BASE_URL}/${id}/reject`, { reason });
    return response.data;
  },

  async markAsPaid(id: string) {
    const response = await api.post(`${BASE_URL}/${id}/pay`);
    return response.data;
  },

  async delete(id: string) {
    const response = await api.delete(`${BASE_URL}/${id}`);
    return response.data;
  },

  // Statistics
  async getStatistics() {
    const response = await api.get(`${BASE_URL}/statistics`);
    return response.data;
  },

  async getCategoryBreakdown(startDate?: string, endDate?: string) {
    const response = await api.get(`${BASE_URL}/category-breakdown`, {
      params: { startDate, endDate },
    });
    return response.data;
  },
};

export default expensesService;
