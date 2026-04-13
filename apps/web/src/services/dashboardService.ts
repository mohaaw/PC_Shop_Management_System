import api from './api';

// ============================================
// TYPES
// ============================================

export interface DashboardData {
  sales: {
    today: number;
    yesterday: number;
    change: number;
  };
  orders: {
    today: number;
    yesterday: number;
    change: number;
  };
  customers: {
    total: number;
    active: number;
    newThisMonth: number;
  };
  inventory: {
    totalProducts: number;
    lowStock: number;
    outOfStock: number;
  };
  revenue: {
    today: number;
    thisWeek: number;
    thisMonth: number;
    growth: number;
  };
  topProducts: Array<{
    id: string;
    name: string;
    sales: number;
    revenue: number;
  }>;
  recentSales: Array<{
    id: string;
    invoiceNumber: string;
    customerName: string;
    amount: number;
    date: string;
  }>;
}

export interface SalesOverview {
  today: number;
  yesterday: number;
  change: number;
  thisWeek: number;
  lastWeek: number;
  weekChange: number;
  thisMonth: number;
  lastMonth: number;
  monthChange: number;
}

export interface TopProduct {
  id: string;
  name: string;
  sku: string;
  sales: number;
  revenue: number;
  profit: number;
}

export interface RecentSale {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerEmail?: string;
  amount: number;
  status: 'completed' | 'pending' | 'cancelled';
  paymentMethod: string;
  date: string;
  items: number;
}

// ============================================
// MOCK DATA FALLBACK
// ============================================

/**
 * Mock dashboard data for when API is unavailable
 * Provides a graceful degradation experience
 */
const MOCK_DASHBOARD_DATA: DashboardData = {
  sales: {
    today: 1250.00,
    yesterday: 1100.00,
    change: 13.6,
  },
  orders: {
    today: 24,
    yesterday: 18,
    change: 33.3,
  },
  customers: {
    total: 156,
    active: 89,
    newThisMonth: 23,
  },
  inventory: {
    totalProducts: 245,
    lowStock: 12,
    outOfStock: 3,
  },
  revenue: {
    today: 1250.00,
    thisWeek: 8750.00,
    thisMonth: 35000.00,
    growth: 12.5,
  },
  topProducts: [
    { id: '1', name: 'Gaming Laptop Pro', sales: 45, revenue: 45000.00 },
    { id: '2', name: 'Wireless Mouse', sales: 120, revenue: 6000.00 },
    { id: '3', name: 'Mechanical Keyboard', sales: 85, revenue: 12750.00 },
    { id: '4', name: 'USB-C Hub', sales: 200, revenue: 10000.00 },
    { id: '5', name: 'Monitor 27"', sales: 30, revenue: 9000.00 },
  ],
  recentSales: [
    { id: '1', invoiceNumber: 'INV-2024-001', customerName: 'John Doe', amount: 1299.99, date: new Date().toISOString() },
    { id: '2', invoiceNumber: 'INV-2024-002', customerName: 'Jane Smith', amount: 89.99, date: new Date().toISOString() },
    { id: '3', invoiceNumber: 'INV-2024-003', customerName: 'Bob Wilson', amount: 249.99, date: new Date().toISOString() },
    { id: '4', invoiceNumber: 'INV-2024-004', customerName: 'Alice Brown', amount: 599.99, date: new Date().toISOString() },
    { id: '5', invoiceNumber: 'INV-2024-005', customerName: 'Charlie Davis', amount: 149.99, date: new Date().toISOString() },
  ],
};

// ============================================
// SERVICE
// ============================================

export const dashboardService = {
  /**
   * Get complete dashboard data
   * Fetches all dashboard metrics in a single call
   * Falls back to mock data if API is unavailable or returns incomplete data
   */
  async getDashboardData(): Promise<DashboardData> {
    try {
      const response = await api.get('/reports/dashboard');
      const data = response.data;
      
      // Validate that the response has all required fields
      if (!data || !data.sales || !data.orders || !data.customers || 
          !data.inventory || !data.revenue || !Array.isArray(data.topProducts) || 
          !Array.isArray(data.recentSales)) {
        console.warn('[DashboardService] API returned incomplete data, using mock data');
        return MOCK_DASHBOARD_DATA;
      }
      
      return data;
    } catch (error) {
      console.warn('[DashboardService] API unavailable, using mock data for dashboard');
      console.error('[DashboardService] Dashboard API error:', error);
      return MOCK_DASHBOARD_DATA;
    }
  },

  /**
   * Get sales overview statistics
   * Returns today, week, and month sales with comparison data
   */
  async getSalesOverview(): Promise<SalesOverview> {
    try {
      const response = await api.get('/reports/sales-overview');
      return response.data;
    } catch (error) {
      console.warn('API unavailable, using mock data for sales overview');
      console.error('Sales overview API error:', error);
      return {
        today: 1250.00,
        yesterday: 1100.00,
        change: 13.6,
        thisWeek: 8750.00,
        lastWeek: 7500.00,
        weekChange: 16.7,
        thisMonth: 35000.00,
        lastMonth: 31000.00,
        monthChange: 12.9,
      };
    }
  },

  /**
   * Get top selling products
   * @param limit - Number of products to return (default: 10)
   * @param period - Time period for ranking (default: 'month')
   */
  async getTopProducts(limit: number = 10, period: string = 'month'): Promise<TopProduct[]> {
    try {
      const response = await api.get('/reports/top-products', {
        params: { limit, period },
      });
      return response.data;
    } catch (error) {
      console.warn('API unavailable, using mock data for top products');
      console.error('Top products API error:', error);
      return [
        { id: '1', name: 'Gaming Laptop Pro', sku: 'GLP-001', sales: 45, revenue: 45000.00, profit: 9000.00 },
        { id: '2', name: 'Wireless Mouse', sku: 'WM-002', sales: 120, revenue: 6000.00, profit: 1800.00 },
        { id: '3', name: 'Mechanical Keyboard', sku: 'MK-003', sales: 85, revenue: 12750.00, profit: 3825.00 },
        { id: '4', name: 'USB-C Hub', sku: 'UCH-004', sales: 200, revenue: 10000.00, profit: 3000.00 },
        { id: '5', name: 'Monitor 27"', sku: 'M27-005', sales: 30, revenue: 9000.00, profit: 1800.00 },
      ];
    }
  },

  /**
   * Get recent sales transactions
   * @param limit - Number of sales to return (default: 10)
   */
  async getRecentSales(limit: number = 10): Promise<RecentSale[]> {
    try {
      const response = await api.get('/reports/recent-sales', {
        params: { limit },
      });
      return response.data;
    } catch (error) {
      console.warn('API unavailable, using mock data for recent sales');
      console.error('Recent sales API error:', error);
      return [
        { id: '1', invoiceNumber: 'INV-2024-001', customerName: 'John Doe', amount: 1299.99, status: 'completed' as const, paymentMethod: 'credit_card', date: new Date().toISOString(), items: 1 },
        { id: '2', invoiceNumber: 'INV-2024-002', customerName: 'Jane Smith', amount: 89.99, status: 'completed' as const, paymentMethod: 'paypal', date: new Date().toISOString(), items: 2 },
        { id: '3', invoiceNumber: 'INV-2024-003', customerName: 'Bob Wilson', amount: 249.99, status: 'pending' as const, paymentMethod: 'bank_transfer', date: new Date().toISOString(), items: 1 },
        { id: '4', invoiceNumber: 'INV-2024-004', customerName: 'Alice Brown', amount: 599.99, status: 'completed' as const, paymentMethod: 'credit_card', date: new Date().toISOString(), items: 3 },
        { id: '5', invoiceNumber: 'INV-2024-005', customerName: 'Charlie Davis', amount: 149.99, status: 'completed' as const, paymentMethod: 'cash', date: new Date().toISOString(), items: 1 },
      ];
    }
  },

  /**
   * Get inventory alerts
   * Returns products with low stock or out of stock status
   */
  async getInventoryAlerts(): Promise<{
    lowStock: Array<{
      id: string;
      name: string;
      sku: string;
      currentStock: number;
      minStockLevel: number;
    }>;
    outOfStock: Array<{
      id: string;
      name: string;
      sku: string;
      lastRestocked?: string;
    }>;
  }> {
    try {
      const response = await api.get('/reports/inventory-alerts');
      return response.data;
    } catch (error) {
      console.warn('API unavailable, using mock data for inventory alerts');
      console.error('Inventory alerts API error:', error);
      return {
        lowStock: [
          { id: '1', name: 'Gaming Mouse', sku: 'GM-001', currentStock: 5, minStockLevel: 10 },
          { id: '2', name: 'USB Cable', sku: 'UC-002', currentStock: 8, minStockLevel: 20 },
          { id: '3', name: 'Laptop Stand', sku: 'LS-003', currentStock: 3, minStockLevel: 10 },
        ],
        outOfStock: [
          { id: '4', name: 'Webcam HD', sku: 'WH-004', lastRestocked: '2024-01-15' },
          { id: '5', name: 'Headset Pro', sku: 'HP-005', lastRestocked: '2024-01-10' },
        ],
      };
    }
  },

  /**
   * Get customer statistics
   */
  async getCustomerStats(): Promise<{
    total: number;
    active: number;
    newThisMonth: number;
    newThisWeek: number;
    retentionRate: number;
  }> {
    try {
      const response = await api.get('/reports/customer-stats');
      return response.data;
    } catch (error) {
      console.warn('API unavailable, using mock data for customer stats');
      console.error('Customer stats API error:', error);
      return {
        total: 156,
        active: 89,
        newThisMonth: 23,
        newThisWeek: 7,
        retentionRate: 72.5,
      };
    }
  },

  /**
   * Get revenue breakdown
   */
  async getRevenueBreakdown(): Promise<{
    today: number;
    yesterday: number;
    thisWeek: number;
    lastWeek: number;
    thisMonth: number;
    lastMonth: number;
    growth: number;
    byPaymentMethod: Array<{
      method: string;
      amount: number;
      percentage: number;
    }>;
  }> {
    try {
      const response = await api.get('/reports/revenue-breakdown');
      return response.data;
    } catch (error) {
      console.warn('API unavailable, using mock data for revenue breakdown');
      console.error('Revenue breakdown API error:', error);
      return {
        today: 1250.00,
        yesterday: 1100.00,
        thisWeek: 8750.00,
        lastWeek: 7500.00,
        thisMonth: 35000.00,
        lastMonth: 31000.00,
        growth: 12.9,
        byPaymentMethod: [
          { method: 'Credit Card', amount: 21000.00, percentage: 60 },
          { method: 'PayPal', amount: 7000.00, percentage: 20 },
          { method: 'Bank Transfer', amount: 5250.00, percentage: 15 },
          { method: 'Cash', amount: 1750.00, percentage: 5 },
        ],
      };
    }
  },
};
