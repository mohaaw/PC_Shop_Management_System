import api from './api';

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  postalCode: string | null;
  loyaltyPoints: number;
  loyaltyTier: 'bronze' | 'silver' | 'gold' | 'platinum';
  totalPurchases: number;
  lastPurchaseAt: Date | null;
  notes: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CustomerWithRelations extends Customer {
  sales?: any[];
  quotes?: any[];
  serviceRequests?: any[];
  serialNumbers?: any[];
  discounts?: any[];
  _count?: {
    sales: number;
    quotes: number;
    serviceRequests: number;
  };
}

export interface CreateCustomerDto {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  postalCode?: string;
  notes?: string;
}

export interface UpdateCustomerDto {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  postalCode?: string;
  notes?: string;
  isActive?: boolean;
}

export interface CustomersQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  email?: string;
  phone?: string;
  loyaltyTier?: 'bronze' | 'silver' | 'gold' | 'platinum';
  isActive?: boolean;
  minLoyaltyPoints?: number;
  maxLoyaltyPoints?: number;
  hasPurchases?: boolean;
  startDate?: string;
  endDate?: string;
}

export interface CustomerPurchaseHistory {
  customer: {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    loyaltyPoints: number;
    loyaltyTier: string;
  };
  purchases: any[];
  summary: {
    totalPurchases: number;
    totalSpent: number;
    averageOrderValue: number;
  };
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CustomerStatistics {
  customerId: string;
  totalSales: number;
  totalRevenue: number;
  averageOrderValue: number;
  firstPurchaseAt: Date | null;
  lastPurchaseAt: Date | null;
  favoriteProduct: string;
  loyaltyPoints: number;
  loyaltyTier: string;
  salesByMonth: Array<{
    date: Date;
    revenue: number;
    transactions: number;
  }>;
}

class CustomerService {
  /**
   * Get all customers with pagination and filters
   */
  async getCustomers(params: CustomersQueryParams = {}) {
    const response = await api.get('/customers', { params });
    return response.data;
  }

  /**
   * Get customer by ID
   */
  async getCustomer(id: string): Promise<CustomerWithRelations> {
    const response = await api.get(`/customers/${id}`);
    return response.data;
  }

  /**
   * Search customers
   */
  async searchCustomers(query: string, limit: number = 10) {
    const response = await api.get('/customers/search', {
      params: { q: query, limit },
    });
    return response.data;
  }

  /**
   * Get top customers by purchases
   */
  async getTopCustomers(limit: number = 10) {
    const response = await api.get('/customers/top', { params: { limit } });
    return response.data;
  }

  /**
   * Get customers by loyalty tier
   */
  async getCustomersByTier(
    tier: 'bronze' | 'silver' | 'gold' | 'platinum',
    page: number = 1,
    limit: number = 20,
  ) {
    const response = await api.get(`/customers/tier/${tier}`, {
      params: { page, limit },
    });
    return response.data;
  }

  /**
   * Get customer purchase history
   */
  async getPurchaseHistory(
    customerId: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<CustomerPurchaseHistory> {
    const response = await api.get(`/customers/${customerId}/purchase-history`, {
      params: { page, limit },
    });
    return response.data;
  }

  /**
   * Get customer statistics
   */
  async getStatistics(customerId: string): Promise<CustomerStatistics> {
    const response = await api.get(`/customers/${customerId}/statistics`);
    return response.data;
  }

  /**
   * Create a new customer
   */
  async createCustomer(data: CreateCustomerDto): Promise<Customer> {
    const response = await api.post('/customers', data);
    return response.data;
  }

  /**
   * Update a customer
   */
  async updateCustomer(
    id: string,
    data: UpdateCustomerDto,
  ): Promise<Customer> {
    const response = await api.put(`/customers/${id}`, data);
    return response.data;
  }

  /**
   * Delete a customer
   */
  async deleteCustomer(id: string): Promise<Customer> {
    const response = await api.delete(`/customers/${id}`);
    return response.data;
  }

  /**
   * Add loyalty points to a customer
   */
  async addLoyaltyPoints(
    customerId: string,
    points: number,
    reason?: string,
  ): Promise<Customer> {
    const response = await api.post(`/customers/${customerId}/loyalty/add`, null, {
      params: { points, reason },
    });
    return response.data;
  }

  /**
   * Deduct loyalty points from a customer
   */
  async deductLoyaltyPoints(
    customerId: string,
    points: number,
    reason?: string,
  ): Promise<Customer> {
    const response = await api.post(`/customers/${customerId}/loyalty/deduct`, null, {
      params: { points, reason },
    });
    return response.data;
  }

  /**
   * Redeem loyalty points
   */
  async redeemLoyaltyPoints(
    customerId: string,
    points: number,
    saleId?: string,
  ): Promise<Customer> {
    const response = await api.post(`/customers/${customerId}/loyalty/redeem`, null, {
      params: { points, saleId },
    });
    return response.data;
  }
}

export const customerService = new CustomerService();
