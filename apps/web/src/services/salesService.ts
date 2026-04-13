import api from './api';

export interface Sale {
  id: string;
  invoiceNumber: string;
  locationId: string;
  customerId?: string;
  employeeId: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  changeAmount: number;
  status: 'pending' | 'completed' | 'cancelled' | 'refunded';
  paymentStatus: 'pending' | 'paid' | 'partial' | 'refunded';
  paymentMethod: 'cash' | 'card' | 'digital_wallet' | 'credit' | 'split';
  notes?: string;
  createdAt: string;
  location: {
    id: string;
    name: string;
    code: string;
  };
  customer?: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
  };
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    user: {
      email: string;
      role: string;
    };
  };
  items: SaleItem[];
  payments: Payment[];
  returns?: SaleReturn[];
}

export interface SaleItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  product: {
    id: string;
    name: string;
    sku: string;
    barcode?: string;
  };
}

export interface Payment {
  id: string;
  amount: number;
  method: string;
  reference?: string;
  notes?: string;
  createdAt: string;
}

export interface SaleReturn {
  id: string;
  returnNumber: string;
  saleId: string;
  reason: string;
  status: string;
  refundAmount: number;
  refundMethod: string;
  notes?: string;
  createdAt: string;
  items: SaleReturnItem[];
}

export interface SaleReturnItem {
  id: string;
  returnId: string;
  saleItemId: string;
  quantity: number;
  condition: string;
  refundAmount: number;
  notes?: string;
}

export interface SalesQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  paymentStatus?: string;
  locationId?: string;
  customerId?: string;
  employeeId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

export interface SalesResponse {
  data: Sale[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const salesService = {
  /**
   * Get all sales with pagination
   */
  async getSales(params: SalesQueryParams = {}): Promise<SalesResponse> {
    const response = await api.get('/sales', { params });
    return response.data;
  },

  /**
   * Get sale by ID
   */
  async getSale(id: string): Promise<Sale> {
    const response = await api.get(`/sales/${id}`);
    return response.data;
  },

  /**
   * Get sale by invoice number
   */
  async getSaleByInvoice(invoiceNumber: string): Promise<Sale> {
    const response = await api.get(`/sales/invoice/${invoiceNumber}`);
    return response.data;
  },

  /**
   * Get today's sales
   */
  async getTodaySales(locationId?: string): Promise<{
    sales: Sale[];
    summary: {
      totalRevenue: number;
      totalTransactions: number;
      averageTransaction: number;
    };
  }> {
    const response = await api.get('/sales/today', { params: { locationId } });
    return response.data;
  },

  /**
   * Get sales statistics
   */
  async getStatistics(startDate: string, endDate: string, locationId?: string): Promise<{
    totalSales: number;
    totalRevenue: number;
    totalItems: number;
    salesByDay: Array<{
      date: string;
      revenue: number;
      transactions: number;
    }>;
    topProducts: Array<{
      productId: string;
      name: string;
      sku: string;
      quantitySold: number;
      revenue: number;
    }>;
  }> {
    const response = await api.get('/sales/statistics', {
      params: { startDate, endDate, locationId },
    });
    return response.data;
  },

  /**
   * Get recent sales
   */
  async getRecentSales(limit?: number, locationId?: string): Promise<Sale[]> {
    const response = await api.get('/sales/recent', { params: { limit, locationId } });
    return response.data;
  },

  /**
   * Get invoice data for PDF generation
   */
  async getInvoiceData(id: string): Promise<any> {
    const response = await api.get(`/sales/${id}/invoice-data`);
    return response.data;
  },

  /**
   * Cancel a sale
   */
  async cancelSale(id: string, reason?: string): Promise<Sale> {
    const response = await api.post(`/sales/${id}/cancel`, { reason });
    return response.data;
  },

  /**
   * Update payment status
   */
  async updatePaymentStatus(id: string, paymentStatus: string): Promise<Sale> {
    const response = await api.put(`/sales/${id}/payment-status`, { paymentStatus });
    return response.data;
  },

  /**
   * Add payment to sale
   */
  async addPayment(id: string, amount: number, method: string, reference?: string): Promise<Sale> {
    const response = await api.post(`/sales/${id}/payment`, { amount, method, reference });
    return response.data;
  },

  /**
   * Get sale returns
   */
  async getSaleReturns(saleId: string): Promise<SaleReturn[]> {
    const response = await api.get(`/sales/${saleId}/returns`);
    return response.data;
  },
};
