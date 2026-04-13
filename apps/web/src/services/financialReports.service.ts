import api from './api';

const BASE_URL = '/api/financial-reports';

export interface ProfitLossReport {
  id: string;
  reportNumber: string;
  period: string;
  periodStart: string;
  periodEnd: string;
  generatedAt: string;
  generatedBy: string;
  productRevenue: number;
  serviceRevenue: number;
  otherRevenue: number;
  totalRevenue: number;
  openingInventory: number;
  purchases: number;
  closingInventory: number;
  costOfGoodsSold: number;
  grossProfit: number;
  grossMargin: number;
  operatingExpenses: string;
  totalOperatingExpenses: number;
  operatingProfit: number;
  operatingMargin: number;
  otherIncome: number;
  otherExpenses: number;
  netProfit: number;
  netMargin: number;
  priorPeriodRevenue?: number;
  priorPeriodProfit?: number;
  growthPercentage?: number;
  status: string;
  notes?: string;
}

export interface FinancialSummary {
  period: string;
  revenue: number;
  cogs: number;
  grossProfit: number;
  grossMargin: number;
  operatingExpenses: number;
  operatingProfit: number;
  operatingMargin: number;
  netProfit: number;
  netMargin: number;
  growthPercentage: number;
}

export interface ProfitLossQueryParams {
  page?: number;
  limit?: number;
  period?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}

export const financialReportsService = {
  // Profit & Loss Reports
  async getProfitLossReports(params?: ProfitLossQueryParams) {
    const response = await api.get(`${BASE_URL}/profit-loss`, { params });
    return response.data;
  },

  async getProfitLossReport(id: string) {
    const response = await api.get(`${BASE_URL}/profit-loss/${id}`);
    return response.data;
  },

  async getProfitLossReportByNumber(reportNumber: string) {
    const response = await api.get(`${BASE_URL}/profit-loss/number/${reportNumber}`);
    return response.data;
  },

  async generateProfitLossReport(data: {
    periodStart: string;
    periodEnd: string;
    generatedBy: string;
    notes?: string;
  }) {
    const response = await api.post(`${BASE_URL}/profit-loss/generate`, data);
    return response.data;
  },

  async updateProfitLossReport(id: string, data: Partial<ProfitLossReport>) {
    const response = await api.put(`${BASE_URL}/profit-loss/${id}`, data);
    return response.data;
  },

  async finalizeProfitLossReport(id: string) {
    const response = await api.post(`${BASE_URL}/profit-loss/${id}/finalize`);
    return response.data;
  },

  async deleteProfitLossReport(id: string) {
    const response = await api.delete(`${BASE_URL}/profit-loss/${id}`);
    return response.data;
  },

  // Financial Summary
  async getFinancialSummary(periodStart?: string, periodEnd?: string) {
    const response = await api.get(`${BASE_URL}/summary`, {
      params: { periodStart, periodEnd },
    });
    return response.data;
  },

  async getFinancialMetrics(periodStart: string, periodEnd: string) {
    const response = await api.get(`${BASE_URL}/metrics`, {
      params: { periodStart, periodEnd },
    });
    return response.data;
  },
};

export default financialReportsService;
