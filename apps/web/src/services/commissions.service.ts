import api from './api';

const BASE_URL = '/api/commissions';

export interface CommissionPayout {
  id: string;
  payoutNumber: string;
  employeeId: string;
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  periodStart: string;
  periodEnd: string;
  totalCommission: number;
  adjustments: number;
  advanceDeduction: number;
  netPayout: number;
  payoutMethod: string;
  payoutDate?: string;
  payoutReference?: string;
  status: string;
  approvedBy?: string;
  approvedAt?: string;
  processedBy?: string;
  notes?: string;
  createdAt: string;
  commissions?: any[];
}

export interface CommissionAdvance {
  id: string;
  employeeId: string;
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
  };
  amount: number;
  requestDate: string;
  approvedDate?: string;
  deductedFrom?: string;
  deductedAt?: string;
  status: string;
  reason?: string;
  approvedBy?: string;
  notes?: string;
  createdAt: string;
}

export interface CommissionCalculation {
  employee: {
    id: string;
    name: string;
    commissionRate: number;
  };
  period: {
    start: string;
    end: string;
  };
  sales: {
    count: number;
    total: number;
  };
  commission: {
    gross: number;
    advances: number;
    net: number;
  };
  salesDetails: any[];
}

export interface CommissionQueryParams {
  page?: number;
  limit?: number;
  employeeId?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}

export const commissionsService = {
  // Commission Payouts
  async getPayouts(params?: CommissionQueryParams) {
    const response = await api.get(`${BASE_URL}/payouts`, { params });
    return response.data;
  },

  async getPayout(id: string) {
    const response = await api.get(`${BASE_URL}/payouts/${id}`);
    return response.data;
  },

  async getPayoutByNumber(payoutNumber: string) {
    const response = await api.get(`${BASE_URL}/payouts/number/${payoutNumber}`);
    return response.data;
  },

  async createPayout(data: Partial<CommissionPayout>) {
    const response = await api.post(`${BASE_URL}/payouts`, data);
    return response.data;
  },

  async updatePayout(id: string, data: Partial<CommissionPayout>) {
    const response = await api.put(`${BASE_URL}/payouts/${id}`, data);
    return response.data;
  },

  async approvePayout(id: string) {
    const response = await api.post(`${BASE_URL}/payouts/${id}/approve`);
    return response.data;
  },

  async processPayout(id: string) {
    const response = await api.post(`${BASE_URL}/payouts/${id}/process`);
    return response.data;
  },

  async cancelPayout(id: string, reason?: string) {
    const response = await api.post(`${BASE_URL}/payouts/${id}/cancel`, { reason });
    return response.data;
  },

  async deletePayout(id: string) {
    const response = await api.delete(`${BASE_URL}/payouts/${id}`);
    return response.data;
  },

  // Commission Advances
  async getAdvances(employeeId?: string) {
    const response = await api.get(`${BASE_URL}/advances`, {
      params: { employeeId },
    });
    return response.data;
  },

  async getAdvance(id: string) {
    const response = await api.get(`${BASE_URL}/advances/${id}`);
    return response.data;
  },

  async createAdvance(data: Partial<CommissionAdvance>) {
    const response = await api.post(`${BASE_URL}/advances`, data);
    return response.data;
  },

  async approveAdvance(id: string) {
    const response = await api.post(`${BASE_URL}/advances/${id}/approve`);
    return response.data;
  },

  async rejectAdvance(id: string, reason?: string) {
    const response = await api.post(`${BASE_URL}/advances/${id}/reject`, { reason });
    return response.data;
  },

  async deductAdvanceFromPayout(advanceId: string, payoutId: string) {
    const response = await api.post(
      `${BASE_URL}/advances/${advanceId}/deduct-from/${payoutId}`
    );
    return response.data;
  },

  // Commission Calculation
  async calculateCommission(employeeId: string, periodStart: string, periodEnd: string) {
    const response = await api.get(`${BASE_URL}/calculate`, {
      params: { employeeId, periodStart, periodEnd },
    });
    return response.data;
  },

  async getPendingCommissions(employeeId?: string) {
    const response = await api.get(`${BASE_URL}/pending`, {
      params: { employeeId },
    });
    return response.data;
  },

  async getStatistics() {
    const response = await api.get(`${BASE_URL}/statistics`);
    return response.data;
  },
};

export default commissionsService;
