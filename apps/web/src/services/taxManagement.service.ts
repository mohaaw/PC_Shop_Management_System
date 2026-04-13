import api from './api';

const BASE_URL = '/api/tax';

export interface TaxRate {
  id: string;
  name: string;
  code: string;
  rate: number;
  type: string;
  fixedAmount?: number;
  applicableTo: string;
  categoryId?: string;
  productId?: string;
  region?: string;
  isActive: boolean;
  effectiveFrom: string;
  effectiveUntil?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaxExemption {
  id: string;
  customerId: string;
  customer?: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
  };
  certificateNumber: string;
  exemptionType: string;
  validFrom: string;
  validUntil: string;
  documentUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TaxReport {
  id: string;
  reportNumber: string;
  period: string;
  periodStart: string;
  periodEnd: string;
  generatedAt: string;
  generatedBy: string;
  totalSales: number;
  taxableSales: number;
  nonTaxableSales: number;
  taxCollected: number;
  taxByRate: string;
  exemptSales: number;
  status: string;
  filedAt?: string;
  notes?: string;
}

export interface TaxReportQueryParams {
  page?: number;
  limit?: number;
  period?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}

export const taxManagementService = {
  // Tax Rates
  async getTaxRates() {
    const response = await api.get(`${BASE_URL}/rates`);
    return response.data;
  },

  async getActiveTaxRates() {
    const response = await api.get(`${BASE_URL}/rates/active`);
    return response.data;
  },

  async getTaxRate(id: string) {
    const response = await api.get(`${BASE_URL}/rates/${id}`);
    return response.data;
  },

  async createTaxRate(data: Partial<TaxRate>) {
    const response = await api.post(`${BASE_URL}/rates`, data);
    return response.data;
  },

  async updateTaxRate(id: string, data: Partial<TaxRate>) {
    const response = await api.put(`${BASE_URL}/rates/${id}`, data);
    return response.data;
  },

  async deleteTaxRate(id: string) {
    const response = await api.delete(`${BASE_URL}/rates/${id}`);
    return response.data;
  },

  // Tax Exemptions
  async getTaxExemptions() {
    const response = await api.get(`${BASE_URL}/exemptions`);
    return response.data;
  },

  async getTaxExemption(id: string) {
    const response = await api.get(`${BASE_URL}/exemptions/${id}`);
    return response.data;
  },

  async getTaxExemptionByCustomer(customerId: string) {
    const response = await api.get(`${BASE_URL}/exemptions/customer/${customerId}`);
    return response.data;
  },

  async createTaxExemption(data: Partial<TaxExemption>) {
    const response = await api.post(`${BASE_URL}/exemptions`, data);
    return response.data;
  },

  async updateTaxExemption(id: string, data: Partial<TaxExemption>) {
    const response = await api.put(`${BASE_URL}/exemptions/${id}`, data);
    return response.data;
  },

  async deleteTaxExemption(id: string) {
    const response = await api.delete(`${BASE_URL}/exemptions/${id}`);
    return response.data;
  },

  // Tax Reports
  async getTaxReports(params?: TaxReportQueryParams) {
    const response = await api.get(`${BASE_URL}/reports`, { params });
    return response.data;
  },

  async getTaxReport(id: string) {
    const response = await api.get(`${BASE_URL}/reports/${id}`);
    return response.data;
  },

  async getTaxReportByNumber(reportNumber: string) {
    const response = await api.get(`${BASE_URL}/reports/number/${reportNumber}`);
    return response.data;
  },

  async createTaxReport(data: Partial<TaxReport>) {
    const response = await api.post(`${BASE_URL}/reports`, data);
    return response.data;
  },

  async updateTaxReport(id: string, data: Partial<TaxReport>) {
    const response = await api.put(`${BASE_URL}/reports/${id}`, data);
    return response.data;
  },

  async finalizeTaxReport(id: string) {
    const response = await api.post(`${BASE_URL}/reports/${id}/finalize`);
    return response.data;
  },

  async fileTaxReport(id: string) {
    const response = await api.post(`${BASE_URL}/reports/${id}/file`);
    return response.data;
  },

  async deleteTaxReport(id: string) {
    const response = await api.delete(`${BASE_URL}/reports/${id}`);
    return response.data;
  },

  // Tax Calculation
  async calculateTax(amount: number, taxRateCode?: string, customerId?: string) {
    const response = await api.get(`${BASE_URL}/calculate`, {
      params: { amount, taxRateCode, customerId },
    });
    return response.data;
  },

  async generateReportData(periodStart: string, periodEnd: string) {
    const response = await api.get(`${BASE_URL}/reports/generate/${periodStart}/${periodEnd}`);
    return response.data;
  },
};

export default taxManagementService;
