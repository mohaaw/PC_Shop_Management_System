import api from './api';

// ============================================
// TYPES
// ============================================

export interface SalesReportFilters {
  locationId?: string;
  employeeId?: string;
  customerId?: string;
  paymentMethod?: string;
  status?: string;
}

export interface SalesReportData {
  summary: {
    totalRevenue: number;
    totalOrders: number;
    averageOrderValue: number;
    totalItems: number;
    totalDiscount: number;
    totalTax: number;
    totalProfit: number;
  };
  salesByPeriod: Array<{
    period: string;
    revenue: number;
    orders: number;
    items: number;
    profit: number;
  }>;
  topProducts: Array<{
    productId: string;
    name: string;
    sku: string;
    quantitySold: number;
    revenue: number;
    profit: number;
  }>;
  topCustomers: Array<{
    customerId: string;
    name: string;
    totalSpent: number;
    orders: number;
  }>;
  paymentMethodBreakdown: Array<{
    method: string;
    amount: number;
    count: number;
  }>;
  employeePerformance: Array<{
    employeeId: string;
    name: string;
    sales: number;
    orders: number;
    commission: number;
  }>;
}

export interface InventoryReportData {
  summary: {
    totalProducts: number;
    totalValue: number;
    lowStockItems: number;
    outOfStockItems: number;
    totalQuantity: number;
  };
  inventoryByCategory: Array<{
    categoryId: string;
    name: string;
    quantity: number;
    value: number;
  }>;
  lowStockProducts: Array<{
    productId: string;
    name: string;
    sku: string;
    currentStock: number;
    minStockLevel: number;
    reorderQuantity: number;
  }>;
  stockMovements: Array<{
    id: string;
    type: string;
    productName: string;
    quantity: number;
    previousQty: number;
    newQty: number;
    createdAt: string;
    notes?: string;
  }>;
  inventoryAging: Array<{
    ageRange: string;
    count: number;
    value: number;
  }>;
}

export interface CustomerReportData {
  summary: {
    totalCustomers: number;
    newCustomers: number;
    activeCustomers: number;
    totalRevenue: number;
    averageCustomerValue: number;
  };
  customersByTier: Array<{
    tier: string;
    count: number;
    revenue: number;
  }>;
  topCustomers: Array<{
    customerId: string;
    name: string;
    email?: string;
    phone?: string;
    totalSpent: number;
    orders: number;
    lastPurchase?: string;
  }>;
  customerGrowth: Array<{
    period: string;
    newCustomers: number;
    activeCustomers: number;
    revenue: number;
  }>;
  customerRetention: {
    retentionRate: number;
    churnRate: number;
    repeatCustomerRate: number;
  };
}

export interface EmployeeReportData {
  summary: {
    totalEmployees: number;
    activeEmployees: number;
    totalSales: number;
    totalCommission: number;
    averageSalesPerEmployee: number;
  };
  salesByEmployee: Array<{
    employeeId: string;
    name: string;
    position?: string;
    sales: number;
    orders: number;
    commission: number;
    averageOrderValue: number;
  }>;
  attendance: Array<{
    employeeId: string;
    name: string;
    presentDays: number;
    absentDays: number;
    lateDays: number;
    attendanceRate: number;
  }>;
  commissionDetails: Array<{
    employeeId: string;
    name: string;
    totalCommission: number;
    paidCommission: number;
    pendingCommission: number;
  }>;
  taskCompletion: Array<{
    employeeId: string;
    name: string;
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    completionRate: number;
  }>;
}

export interface FinancialReportData {
  summary: {
    totalRevenue: number;
    totalExpenses: number;
    netProfit: number;
    profitMargin: number;
    taxCollected: number;
    discountsGiven: number;
  };
  revenueByPeriod: Array<{
    period: string;
    revenue: number;
    expenses: number;
    profit: number;
  }>;
  expenseCategories: Array<{
    category: string;
    amount: number;
    percentage: number;
  }>;
  cashFlow: {
    openingBalance: number;
    cashIn: number;
    cashOut: number;
    closingBalance: number;
  };
  accountsReceivable: {
    total: number;
    overdue: number;
    byAge: Array<{
      range: string;
      amount: number;
    }>;
  };
  accountsPayable: {
    total: number;
    overdue: number;
    byAge: Array<{
      range: string;
      amount: number;
    }>;
  };
}

export interface DashboardSummary {
  todayRevenue: number;
  todayOrders: number;
  monthRevenue: number;
  monthOrders: number;
  lowStockCount: number;
  topProduct: { name: string; revenue: number } | null;
}

export interface ScheduledReport {
  id: string;
  name: string;
  type: string;
  period: string;
  schedule: string;
  time?: string;
  day?: string;
  recipients: string[];
  enabled: boolean;
}

export interface ExportResult {
  format: 'json' | 'csv';
  data: string;
  filename: string;
}

// ============================================
// SERVICE
// ============================================

export const reportsService = {
  /**
   * Get dashboard summary
   */
  async getDashboardSummary(locationId?: string): Promise<DashboardSummary> {
    const response = await api.get('/reports/dashboard', {
      params: { locationId },
    });
    return response.data;
  },

  /**
   * Get sales report
   */
  async getSalesReport(
    period: string = 'month',
    filters?: SalesReportFilters,
    customRange?: { startDate: string; endDate: string },
  ): Promise<SalesReportData> {
    const params: any = { period, ...filters };
    if (customRange) {
      params.startDate = customRange.startDate;
      params.endDate = customRange.endDate;
    }
    const response = await api.get('/reports/sales', { params });
    return response.data;
  },

  /**
   * Get inventory report
   */
  async getInventoryReport(locationId?: string): Promise<InventoryReportData> {
    const response = await api.get('/reports/inventory', {
      params: { locationId },
    });
    return response.data;
  },

  /**
   * Get customer report
   */
  async getCustomerReport(period: string = 'month'): Promise<CustomerReportData> {
    const response = await api.get('/reports/customers', { params: { period } });
    return response.data;
  },

  /**
   * Get employee report
   */
  async getEmployeeReport(period: string = 'month'): Promise<EmployeeReportData> {
    const response = await api.get('/reports/employees', { params: { period } });
    return response.data;
  },

  /**
   * Get financial report
   */
  async getFinancialReport(period: string = 'month'): Promise<FinancialReportData> {
    const response = await api.get('/reports/financial', { params: { period } });
    return response.data;
  },

  /**
   * Export report
   */
  async exportReport(
    type: 'sales' | 'inventory' | 'customers' | 'employees' | 'financial',
    period: string = 'month',
    format: 'json' | 'csv' = 'json',
  ): Promise<ExportResult> {
    const response = await api.get(`/reports/export/${type}`, {
      params: { period, format },
    });
    return response.data;
  },

  /**
   * Get scheduled reports
   */
  async getScheduledReports(): Promise<{ scheduled: ScheduledReport[] }> {
    const response = await api.get('/reports/scheduled');
    return response.data;
  },

  /**
   * Create scheduled report
   */
  async createScheduledReport(report: {
    name: string;
    type: string;
    period: string;
    schedule: string;
    recipients: string[];
    filters?: any;
  }): Promise<any> {
    const response = await api.post('/reports/scheduled', report);
    return response.data;
  },

  /**
   * Get trend data
   */
  async getTrends(
    metric: 'revenue' | 'orders' | 'customers' | 'products',
    period: string = 'month',
  ): Promise<any> {
    const response = await api.get(`/reports/trends/${metric}`, {
      params: { period },
    });
    return response.data;
  },
};
