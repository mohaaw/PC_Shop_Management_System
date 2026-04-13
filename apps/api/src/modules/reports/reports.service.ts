import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { Prisma } from '@prisma/client';

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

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
    createdAt: Date;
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
    lastPurchase?: Date;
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

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Helper to get date range based on period
   */
  private getDateRange(period: string): DateRange {
    const now = new Date();
    const startDate = new Date();

    switch (period) {
      case 'today':
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'yesterday':
        startDate.setDate(startDate.getDate() - 1);
        startDate.setHours(0, 0, 0, 0);
        now.setHours(0, 0, 0, 0);
        break;
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(startDate.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(startDate.getDate() - 30);
    }

    return { startDate, endDate: now };
  }

  /**
   * Generate Sales Report
   */
  async getSalesReport(
    period: string,
    filters?: SalesReportFilters,
    customRange?: { startDate: string; endDate: string },
  ): Promise<SalesReportData> {
    const dateRange = customRange
      ? {
          startDate: new Date(customRange.startDate),
          endDate: new Date(customRange.endDate),
        }
      : this.getDateRange(period);

    // Build where clause
    const where: Prisma.SaleWhereInput = {
      createdAt: {
        gte: dateRange.startDate,
        lte: dateRange.endDate,
      },
      status: 'completed',
    };

    if (filters?.locationId) {
      where.locationId = filters.locationId;
    }
    if (filters?.employeeId) {
      where.employeeId = filters.employeeId;
    }
    if (filters?.customerId) {
      where.customerId = filters.customerId;
    }
    if (filters?.paymentMethod) {
      where.paymentMethod = filters.paymentMethod as any;
    }
    if (filters?.status) {
      where.status = filters.status as any;
    }

    // Get all sales in range
    const sales = await this.prisma.sale.findMany({
      where,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        payments: true,
        employee: {
          include: {
            user: true,
          },
        },
        customer: true,
        location: true,
      },
    });

    // Calculate summary
    const summary = {
      totalRevenue: sales.reduce((sum, sale) => sum + Number(sale.totalAmount), 0),
      totalOrders: sales.length,
      averageOrderValue: sales.length > 0 ? sales.reduce((sum, sale) => sum + Number(sale.totalAmount), 0) / sales.length : 0,
      totalItems: sales.reduce((sum, sale) => sum + sale.items.reduce((s, i) => s + i.quantity, 0), 0),
      totalDiscount: sales.reduce((sum, sale) => sum + Number(sale.discountAmount), 0),
      totalTax: sales.reduce((sum, sale) => sum + Number(sale.taxAmount), 0),
      totalProfit: sales.reduce((sum, sale) => {
        const itemCost = sale.items.reduce((s, i) => s + (Number(i.product.costPrice) * i.quantity), 0);
        return sum + (Number(sale.totalAmount) - itemCost);
      }, 0),
    };

    // Group sales by period (day)
    const salesByPeriodMap = new Map<string, { revenue: number; orders: number; items: number; profit: number }>();
    for (const sale of sales) {
      const dateKey = sale.createdAt.toISOString().split('T')[0];
      const existing = salesByPeriodMap.get(dateKey) || { revenue: 0, orders: 0, items: 0, profit: 0 };
      const itemCost = sale.items.reduce((s, i) => s + (Number(i.product.costPrice) * i.quantity), 0);
      
      salesByPeriodMap.set(dateKey, {
        revenue: existing.revenue + Number(sale.totalAmount),
        orders: existing.orders + 1,
        items: existing.items + sale.items.reduce((s, i) => s + i.quantity, 0),
        profit: existing.profit + (Number(sale.totalAmount) - itemCost),
      });
    }

    const salesByPeriod = Array.from(salesByPeriodMap.entries()).map(([period, data]) => ({
      period,
      ...data,
    })).sort((a, b) => a.period.localeCompare(b.period));

    // Top products
    const productMap = new Map<string, { productId: string; name: string; sku: string; quantitySold: number; revenue: number; cost: number }>();
    for (const sale of sales) {
      for (const item of sale.items) {
        const existing = productMap.get(item.productId) || {
          productId: item.productId,
          name: item.product.name,
          sku: item.product.sku,
          quantitySold: 0,
          revenue: 0,
          cost: 0,
        };
        productMap.set(item.productId, {
          ...existing,
          quantitySold: existing.quantitySold + item.quantity,
          revenue: existing.revenue + Number(item.totalAmount),
          cost: existing.cost + (Number(item.product.costPrice) * item.quantity),
        });
      }
    }

    const topProducts = Array.from(productMap.values())
      .map(p => ({
        productId: p.productId,
        name: p.name,
        sku: p.sku,
        quantitySold: p.quantitySold,
        revenue: p.revenue,
        profit: p.revenue - p.cost,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    // Top customers
    const customerMap = new Map<string, { customerId: string; name: string; totalSpent: number; orders: number }>();
    for (const sale of sales) {
      if (!sale.customer) continue;
      const customerId = sale.customerId!;
      const existing = customerMap.get(customerId) || {
        customerId,
        name: `${sale.customer.firstName} ${sale.customer.lastName}`,
        totalSpent: 0,
        orders: 0,
      };
      customerMap.set(customerId, {
        ...existing,
        totalSpent: existing.totalSpent + Number(sale.totalAmount),
        orders: existing.orders + 1,
      });
    }

    const topCustomers = Array.from(customerMap.values())
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 10);

    // Payment method breakdown
    const paymentMethodMap = new Map<string, { amount: number; count: number }>();
    for (const sale of sales) {
      const existing = paymentMethodMap.get(sale.paymentMethod) || { amount: 0, count: 0 };
      paymentMethodMap.set(sale.paymentMethod, {
        amount: existing.amount + Number(sale.totalAmount),
        count: existing.count + 1,
      });
    }

    const paymentMethodBreakdown = Array.from(paymentMethodMap.entries()).map(([method, data]) => ({
      method,
      ...data,
    }));

    // Employee performance
    const employeeMap = new Map<string, { employeeId: string; name: string; sales: number; orders: number; commission: number }>();
    for (const sale of sales) {
      const existing = employeeMap.get(sale.employeeId) || {
        employeeId: sale.employeeId,
        name: `${sale.employee.firstName} ${sale.employee.lastName}`,
        sales: 0,
        orders: 0,
        commission: 0,
      };
      const commission = Number(sale.totalAmount) * Number(sale.employee.commissionRate) / 100;
      employeeMap.set(sale.employeeId, {
        ...existing,
        sales: existing.sales + Number(sale.totalAmount),
        orders: existing.orders + 1,
        commission: existing.commission + commission,
      });
    }

    const employeePerformance = Array.from(employeeMap.values()).sort((a, b) => b.sales - a.sales);

    return {
      summary,
      salesByPeriod,
      topProducts,
      topCustomers,
      paymentMethodBreakdown,
      employeePerformance,
    };
  }

  /**
   * Generate Inventory Report
   */
  async getInventoryReport(locationId?: string): Promise<InventoryReportData> {
    const where: Prisma.InventoryWhereInput = locationId ? { locationId } : {};

    const inventories = await this.prisma.inventory.findMany({
      where,
      include: {
        product: {
          include: {
            category: true,
          },
        },
      },
    });

    // Calculate summary
    const summary = {
      totalProducts: inventories.length,
      totalValue: inventories.reduce((sum, inv) => {
        return sum + (Number(inv.product.sellingPrice) * inv.quantity);
      }, 0),
      lowStockItems: inventories.filter(inv => inv.quantity <= inv.product.minStockLevel && inv.quantity > 0).length,
      outOfStockItems: inventories.filter(inv => inv.quantity === 0).length,
      totalQuantity: inventories.reduce((sum, inv) => sum + inv.quantity, 0),
    };

    // Group by category
    const categoryMap = new Map<string, { categoryId: string; name: string; quantity: number; value: number }>();
    for (const inv of inventories) {
      const categoryId = inv.product.categoryId || 'uncategorized';
      const categoryName = inv.product.category?.name || 'Uncategorized';
      const existing = categoryMap.get(categoryId) || {
        categoryId,
        name: categoryName,
        quantity: 0,
        value: 0,
      };
      categoryMap.set(categoryId, {
        ...existing,
        quantity: existing.quantity + inv.quantity,
        value: existing.value + (Number(inv.product.sellingPrice) * inv.quantity),
      });
    }

    const inventoryByCategory = Array.from(categoryMap.values()).sort((a, b) => b.value - a.value);

    // Low stock products
    const lowStockProducts = inventories
      .filter(inv => inv.quantity <= inv.product.minStockLevel)
      .map(inv => ({
        productId: inv.productId,
        name: inv.product.name,
        sku: inv.product.sku,
        currentStock: inv.quantity,
        minStockLevel: inv.product.minStockLevel,
        reorderQuantity: inv.product.reorderQuantity,
      }))
      .sort((a, b) => a.currentStock - b.currentStock);

    // Recent stock movements
    const stockMovements = await this.prisma.stockMovement.findMany({
      where: locationId ? {
        inventory: { locationId }
      } : {},
      include: {
        inventory: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const formattedMovements = stockMovements.map(movement => ({
      id: movement.id,
      type: movement.type,
      productName: movement.inventory.product.name,
      quantity: movement.quantity,
      previousQty: movement.previousQty,
      newQty: movement.newQty,
      createdAt: movement.createdAt,
      notes: movement.notes ?? undefined,
    }));

    // Inventory aging (simplified - based on last counted)
    const now = new Date();
    const agingMap = new Map<string, { count: number; value: number }>();
    for (const inv of inventories) {
      const daysSinceCount = inv.lastCountedAt
        ? Math.floor((now.getTime() - inv.lastCountedAt.getTime()) / (1000 * 60 * 60 * 24))
        : 999;
      
      let ageRange = '90+ days';
      if (daysSinceCount < 7) ageRange = '0-7 days';
      else if (daysSinceCount < 30) ageRange = '7-30 days';
      else if (daysSinceCount < 90) ageRange = '30-90 days';

      const existing = agingMap.get(ageRange) || { count: 0, value: 0 };
      agingMap.set(ageRange, {
        count: existing.count + 1,
        value: existing.value + (Number(inv.product.sellingPrice) * inv.quantity),
      });
    }

    const inventoryAging = Array.from(agingMap.entries()).map(([ageRange, data]) => ({
      ageRange,
      ...data,
    }));

    return {
      summary,
      inventoryByCategory,
      lowStockProducts,
      stockMovements: formattedMovements,
      inventoryAging,
    };
  }

  /**
   * Generate Customer Report
   */
  async getCustomerReport(period: string): Promise<CustomerReportData> {
    const dateRange = this.getDateRange(period);

    // Get all customers
    const customers = await this.prisma.customer.findMany({
      include: {
        sales: {
          where: {
            createdAt: {
              gte: dateRange.startDate,
              lte: dateRange.endDate,
            },
            status: 'completed',
          },
        },
      },
    });

    // Get new customers in period
    const newCustomers = await this.prisma.customer.count({
      where: {
        createdAt: {
          gte: dateRange.startDate,
          lte: dateRange.endDate,
        },
      },
    });

    // Calculate summary
    const totalRevenue = customers.reduce((sum, c) => {
      return sum + c.sales.reduce((s, sale) => s + Number(sale.totalAmount), 0);
    }, 0);

    const activeCustomers = customers.filter(c => c.sales.length > 0).length;

    const summary = {
      totalCustomers: customers.length,
      newCustomers,
      activeCustomers,
      totalRevenue,
      averageCustomerValue: activeCustomers > 0 ? totalRevenue / activeCustomers : 0,
    };

    // Customers by tier
    const tierMap = new Map<string, { count: number; revenue: number }>();
    for (const customer of customers) {
      const tier = (customer as any).loyaltyTier || 'bronze';
      const revenue = customer.sales.reduce((s, sale) => s + Number(sale.totalAmount), 0);
      const existing = tierMap.get(tier) || { count: 0, revenue: 0 };
      tierMap.set(tier, {
        count: existing.count + 1,
        revenue: existing.revenue + revenue,
      });
    }

    const customersByTier = Array.from(tierMap.entries()).map(([tier, data]) => ({
      tier,
      ...data,
    }));

    // Top customers
    const topCustomers = customers
      .map(c => ({
        customerId: c.id,
        name: `${c.firstName} ${c.lastName}`,
        email: c.email ?? undefined,
        phone: c.phone ?? undefined,
        totalSpent: c.sales.reduce((s, sale) => s + Number(sale.totalAmount), 0),
        orders: c.sales.length,
        lastPurchase: c.sales.length > 0 ? new Date(Math.max(...c.sales.map(s => s.createdAt.getTime()))) : undefined,
      }))
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 10);

    // Customer growth by period (simplified - by week)
    const growthMap = new Map<string, { newCustomers: number; activeCustomers: number; revenue: number }>();
    for (const customer of customers) {
      const weekKey = customer.createdAt.toISOString().split('T')[0];
      const existing = growthMap.get(weekKey) || { newCustomers: 0, activeCustomers: 0, revenue: 0 };
      
      const periodRevenue = customer.sales.reduce((s, sale) => s + Number(sale.totalAmount), 0);
      growthMap.set(weekKey, {
        newCustomers: existing.newCustomers + 1,
        activeCustomers: existing.activeCustomers + (customer.sales.length > 0 ? 1 : 0),
        revenue: existing.revenue + periodRevenue,
      });
    }

    const customerGrowth = Array.from(growthMap.entries())
      .map(([period, data]) => ({ period, ...data }))
      .sort((a, b) => a.period.localeCompare(b.period));

    // Customer retention metrics
    const repeatCustomers = customers.filter(c => c.sales.length > 1).length;
    const retentionRate = customers.length > 0 ? (repeatCustomers / customers.length) * 100 : 0;
    const churnRate = 100 - retentionRate;
    const repeatCustomerRate = activeCustomers > 0 ? (repeatCustomers / activeCustomers) * 100 : 0;

    return {
      summary,
      customersByTier,
      topCustomers,
      customerGrowth,
      customerRetention: {
        retentionRate,
        churnRate,
        repeatCustomerRate,
      },
    };
  }

  /**
   * Generate Employee Report
   */
  async getEmployeeReport(period: string): Promise<EmployeeReportData> {
    const dateRange = this.getDateRange(period);

    // Get all employees
    const employees = await this.prisma.employee.findMany({
      where: { status: 'active' },
      include: {
        sales: {
          where: {
            createdAt: {
              gte: dateRange.startDate,
              lte: dateRange.endDate,
            },
            status: 'completed',
          },
          include: {
            items: true,
          },
        },
        commissions: {
          where: {
            createdAt: {
              gte: dateRange.startDate,
              lte: dateRange.endDate,
            },
          },
        },
        attendances: {
          where: {
            date: {
              gte: dateRange.startDate,
              lte: dateRange.endDate,
            },
          },
        },
        tasks: {
          where: {
            createdAt: {
              gte: dateRange.startDate,
              lte: dateRange.endDate,
            },
          },
        },
        user: true,
      },
    });

    // Calculate summary
    const totalSales = employees.reduce((sum, e) => {
      return sum + e.sales.reduce((s, sale) => s + Number(sale.totalAmount), 0);
    }, 0);

    const totalCommission = employees.reduce((sum, e) => {
      return sum + e.commissions.reduce((s, c) => s + Number(c.amount), 0);
    }, 0);

    const summary = {
      totalEmployees: employees.length,
      activeEmployees: employees.filter(e => e.status === 'active').length,
      totalSales,
      totalCommission,
      averageSalesPerEmployee: employees.length > 0 ? totalSales / employees.length : 0,
    };

    // Sales by employee
    const salesByEmployee = employees.map(e => ({
      employeeId: e.id,
      name: `${e.firstName} ${e.lastName}`,
      position: e.position ?? undefined,
      sales: e.sales.reduce((s, sale) => s + Number(sale.totalAmount), 0),
      orders: e.sales.length,
      commission: e.commissions.reduce((s, c) => s + Number(c.amount), 0),
      averageOrderValue: e.sales.length > 0 ? e.sales.reduce((s, sale) => s + Number(sale.totalAmount), 0) / e.sales.length : 0,
    })).sort((a, b) => b.sales - a.sales);

    // Attendance
    const attendance = employees.map(e => {
      const presentDays = e.attendances.filter(a => a.status === 'present').length;
      const absentDays = e.attendances.filter(a => a.status === 'absent').length;
      const lateDays = e.attendances.filter(a => a.status === 'late').length;
      const totalDays = e.attendances.length;
      
      return {
        employeeId: e.id,
        name: `${e.firstName} ${e.lastName}`,
        presentDays,
        absentDays,
        lateDays,
        attendanceRate: totalDays > 0 ? (presentDays / totalDays) * 100 : 0,
      };
    });

    // Commission details
    const commissionDetails = employees.map(e => {
      const totalCommission = e.commissions.reduce((s, c) => s + Number(c.amount), 0);
      const paidCommission = e.commissions.filter(c => c.isPaid).reduce((s, c) => s + Number(c.amount), 0);
      const pendingCommission = totalCommission - paidCommission;
      
      return {
        employeeId: e.id,
        name: `${e.firstName} ${e.lastName}`,
        totalCommission,
        paidCommission,
        pendingCommission,
      };
    });

    // Task completion
    const taskCompletion = employees.map(e => {
      const totalTasks = e.tasks.length;
      const completedTasks = e.tasks.filter(t => t.status === 'completed').length;
      const pendingTasks = e.tasks.filter(t => ['pending', 'in_progress'].includes(t.status)).length;
      
      return {
        employeeId: e.id,
        name: `${e.firstName} ${e.lastName}`,
        totalTasks,
        completedTasks,
        pendingTasks,
        completionRate: totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0,
      };
    });

    return {
      summary,
      salesByEmployee,
      attendance,
      commissionDetails,
      taskCompletion,
    };
  }

  /**
   * Generate Financial Report
   */
  async getFinancialReport(period: string): Promise<FinancialReportData> {
    const dateRange = this.getDateRange(period);

    // Get all completed sales
    const sales = await this.prisma.sale.findMany({
      where: {
        createdAt: {
          gte: dateRange.startDate,
          lte: dateRange.endDate,
        },
        status: 'completed',
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    // Calculate revenue metrics
    const totalRevenue = sales.reduce((sum, sale) => sum + Number(sale.totalAmount), 0);
    const totalTax = sales.reduce((sum, sale) => sum + Number(sale.taxAmount), 0);
    const totalDiscount = sales.reduce((sum, sale) => sum + Number(sale.discountAmount), 0);
    const totalCost = sales.reduce((sum, sale) => {
      return sum + sale.items.reduce((s, i) => s + (Number(i.product.costPrice) * i.quantity), 0);
    }, 0);
    const netProfit = totalRevenue - totalCost;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    // Get expenses (from accounting journal entries for expense accounts)
    const expenseAccounts = await this.prisma.account.findMany({
      where: { type: 'expense', isActive: true },
      select: { id: true },
    });
    const expenseAccountIds = expenseAccounts.map(a => a.id);

    const expenses = await this.prisma.journalEntry.findMany({
      where: {
        createdAt: {
          gte: dateRange.startDate,
          lte: dateRange.endDate,
        },
        accountId: { in: expenseAccountIds },
      },
    });

    const totalExpenses = expenses.reduce((sum, entry) => sum + Math.abs(Number(entry.debit)), 0);

    const summary = {
      totalRevenue,
      totalExpenses,
      netProfit: netProfit - totalExpenses,
      profitMargin,
      taxCollected: totalTax,
      discountsGiven: totalDiscount,
    };

    // Revenue by period (daily)
    const revenueByPeriodMap = new Map<string, { revenue: number; expenses: number; profit: number }>();
    
    for (const sale of sales) {
      const dateKey = sale.createdAt.toISOString().split('T')[0];
      const itemCost = sale.items.reduce((s, i) => s + (Number(i.product.costPrice) * i.quantity), 0);
      const profit = Number(sale.totalAmount) - itemCost;
      
      const existing = revenueByPeriodMap.get(dateKey) || { revenue: 0, expenses: 0, profit: 0 };
      revenueByPeriodMap.set(dateKey, {
        revenue: existing.revenue + Number(sale.totalAmount),
        expenses: existing.expenses,
        profit: existing.profit + profit,
      });
    }

    // Add expenses to period
    for (const entry of expenses) {
      const dateKey = entry.createdAt.toISOString().split('T')[0];
      const existing = revenueByPeriodMap.get(dateKey) || { revenue: 0, expenses: 0, profit: 0 };
      revenueByPeriodMap.set(dateKey, {
        ...existing,
        expenses: existing.expenses + Math.abs(Number(entry.debit)),
        profit: existing.profit - Math.abs(Number(entry.debit)),
      });
    }

    const revenueByPeriod = Array.from(revenueByPeriodMap.entries())
      .map(([period, data]) => ({ period, ...data }))
      .sort((a, b) => a.period.localeCompare(b.period));

    // Expense categories (simplified - would need proper expense categories in accounting)
    const expenseCategories = expenses.reduce((acc, entry) => {
      const category = entry.description || 'Other';
      const existing = acc.find(e => e.category === category);
      if (existing) {
        existing.amount += Math.abs(Number(entry.debit));
      } else {
        acc.push({ category, amount: Math.abs(Number(entry.debit)), percentage: 0 });
      }
      return acc;
    }, [] as Array<{ category: string; amount: number; percentage: number }>);

    // Calculate percentages
    expenseCategories.forEach(cat => {
      cat.percentage = totalExpenses > 0 ? (cat.amount / totalExpenses) * 100 : 0;
    });

    // Cash flow (simplified)
    const cashIn = sales
      .filter(s => s.paymentStatus === 'paid')
      .reduce((sum, s) => sum + Number(s.paidAmount), 0);
    const cashOut = totalExpenses;

    const cashFlow = {
      openingBalance: 0, // Would need to track from previous period
      cashIn,
      cashOut,
      closingBalance: cashIn - cashOut,
    };

    // Accounts receivable (credit sales not fully paid)
    const creditSales = sales.filter(s => s.paymentStatus === 'partial' || s.paymentMethod === 'credit');
    const accountsReceivableTotal = creditSales.reduce((sum, s) => sum + (Number(s.totalAmount) - Number(s.paidAmount)), 0);

    // Accounts payable (simplified - would need proper AP tracking)
    const accountsPayable = {
      total: 0,
      overdue: 0,
      byAge: [],
    };

    return {
      summary,
      revenueByPeriod,
      expenseCategories,
      cashFlow,
      accountsReceivable: {
        total: accountsReceivableTotal,
        overdue: 0, // Would need due date tracking
        byAge: [],
      },
      accountsPayable,
    };
  }

  /**
   * Get Dashboard Summary (quick stats)
   */
  async getDashboardSummary(locationId?: string): Promise<{
    todayRevenue: number;
    todayOrders: number;
    monthRevenue: number;
    monthOrders: number;
    lowStockCount: number;
    topProduct: { name: string; revenue: number } | null;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const where: Prisma.SaleWhereInput = {
      status: 'completed',
    };
    if (locationId) {
      where.locationId = locationId;
    }

    // Today's sales
    const todaySales = await this.prisma.sale.findMany({
      where: {
        ...where,
        createdAt: { gte: today },
      },
    });

    // Month sales
    const monthSales = await this.prisma.sale.findMany({
      where: {
        ...where,
        createdAt: { gte: monthStart },
      },
    });

    // Low stock count - get all inventory and filter
    const allInventory = await this.prisma.inventory.findMany({
      include: { product: true },
    });
    const lowStockCount = allInventory.filter(
      inv => inv.quantity <= inv.product.minStockLevel && inv.quantity > 0
    ).length;

    // Top product this month
    const monthSalesWithItems = await this.prisma.sale.findMany({
      where: {
        ...where,
        createdAt: { gte: monthStart },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    const productRevenue = new Map<string, { name: string; revenue: number }>();
    for (const sale of monthSalesWithItems) {
      for (const item of sale.items) {
        const existing = productRevenue.get(item.productId) || { name: item.product.name, revenue: 0 };
        productRevenue.set(item.productId, {
          ...existing,
          revenue: existing.revenue + Number(item.totalAmount),
        });
      }
    }

    const topProduct = Array.from(productRevenue.entries())
      .map(([_, data]) => data)
      .sort((a, b) => b.revenue - a.revenue)[0] || null;

    return {
      todayRevenue: todaySales.reduce((sum, s) => sum + Number(s.totalAmount), 0),
      todayOrders: todaySales.length,
      monthRevenue: monthSales.reduce((sum, s) => sum + Number(s.totalAmount), 0),
      monthOrders: monthSales.length,
      lowStockCount,
      topProduct,
    };
  }
}
