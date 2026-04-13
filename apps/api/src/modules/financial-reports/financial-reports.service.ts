import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { GenerateProfitLossDto, ProfitLossQueryDto, UpdateProfitLossDto } from './dto';

@Injectable()
export class FinancialReportsService {
  private readonly DEFAULT_PAGE = 1;
  private readonly DEFAULT_LIMIT = 20;

  constructor(private prisma: PrismaService) {}

  // ==========================================================================
  // PROFIT & LOSS REPORTS
  // ==========================================================================

  async findAllProfitLossReports(query: ProfitLossQueryDto) {
    const {
      page = this.DEFAULT_PAGE,
      limit = this.DEFAULT_LIMIT,
      period,
      status,
      startDate,
      endDate,
    } = query;

    const skip = (page - 1) * limit;
    const where: any = {};

    if (period) {
      where.period = period;
    }

    if (status) {
      where.status = status;
    }

    if (startDate || endDate) {
      where.periodStart = {};
      if (startDate) {
        where.periodStart.gte = new Date(startDate);
      }
      if (endDate) {
        where.periodEnd.lte = new Date(endDate);
      }
    }

    const [reports, total] = await Promise.all([
      this.prisma.profitLossReport.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          periodStart: 'desc',
        },
      }),
      this.prisma.profitLossReport.count({ where }),
    ]);

    return {
      data: reports,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    };
  }

  async findProfitLossReportById(id: string) {
    const report = await this.prisma.profitLossReport.findUnique({
      where: { id },
    });

    if (!report) {
      throw new NotFoundException(`Profit & Loss report with ID "${id}" not found`);
    }

    return report;
  }

  async findProfitLossReportByNumber(reportNumber: string) {
    const report = await this.prisma.profitLossReport.findUnique({
      where: { reportNumber },
    });

    if (!report) {
      throw new NotFoundException(`Profit & Loss report with number "${reportNumber}" not found`);
    }

    return report;
  }

  async generateProfitLossReport(dto: GenerateProfitLossDto) {
    const periodStart = new Date(dto.periodStart);
    const periodEnd = new Date(dto.periodEnd);

    // Generate report number
    const reportNumber = await this.generateReportNumber();

    // Calculate all P&L metrics
    const metrics = await this.calculateProfitLossMetrics(periodStart, periodEnd);

    return this.prisma.profitLossReport.create({
      data: {
        reportNumber,
        period: this.formatPeriod(periodStart, periodEnd),
        periodStart,
        periodEnd,
        generatedAt: new Date(),
        generatedBy: dto.generatedBy,
        ...metrics,
        status: 'draft',
        notes: dto.notes,
      },
    });
  }

  async updateProfitLossReport(id: string, dto: UpdateProfitLossDto) {
    const existing = await this.prisma.profitLossReport.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Profit & Loss report with ID "${id}" not found`);
    }

    // Recalculate totals if revenue/expenses changed
    const updateData: any = { ...dto };

    if (dto.productRevenue !== undefined || dto.serviceRevenue !== undefined || dto.otherRevenue !== undefined) {
      const productRevenue = dto.productRevenue ?? existing.productRevenue;
      const serviceRevenue = dto.serviceRevenue ?? existing.serviceRevenue;
      const otherRevenue = dto.otherRevenue ?? existing.otherRevenue;
      updateData.totalRevenue = Number(productRevenue) + Number(serviceRevenue) + Number(otherRevenue);
    }

    if (dto.operatingExpenses) {
      updateData.operatingExpenses = dto.operatingExpenses;
      // Parse and sum operating expenses
      try {
        const expenses = JSON.parse(dto.operatingExpenses);
        const totalOperatingExpenses = Object.values(expenses).reduce((sum: number, val: any) => sum + Number(val), 0);
        updateData.totalOperatingExpenses = totalOperatingExpenses;
      } catch (e) {
        throw new BadRequestException('Invalid operating expenses JSON');
      }
    }

    // Recalculate profits and margins
    const report = await this.prisma.profitLossReport.findUnique({ where: { id } });
    if (report) {
      const totalRevenue = updateData.totalRevenue ?? Number(report.totalRevenue);
      const totalOperatingExpenses = updateData.totalOperatingExpenses ?? Number(report.totalOperatingExpenses);
      const costOfGoodsSold = Number(report.costOfGoodsSold);

      updateData.grossProfit = totalRevenue - costOfGoodsSold;
      updateData.grossMargin = totalRevenue > 0 ? ((totalRevenue - costOfGoodsSold) / totalRevenue) * 100 : 0;

      updateData.operatingProfit = updateData.grossProfit - totalOperatingExpenses;
      updateData.operatingMargin = totalRevenue > 0 ? (updateData.operatingProfit / totalRevenue) * 100 : 0;

      const otherIncome = Number(dto.otherIncome ?? report.otherIncome);
      const otherExpenses = Number(dto.otherExpenses ?? report.otherExpenses);

      updateData.netProfit = updateData.operatingProfit + otherIncome - otherExpenses;
      updateData.netMargin = totalRevenue > 0 ? (updateData.netProfit / totalRevenue) * 100 : 0;
    }

    return this.prisma.profitLossReport.update({
      where: { id },
      data: updateData,
    });
  }

  async finalizeProfitLossReport(id: string) {
    const report = await this.prisma.profitLossReport.findUnique({
      where: { id },
    });

    if (!report) {
      throw new NotFoundException(`Profit & Loss report with ID "${id}" not found`);
    }

    return this.prisma.profitLossReport.update({
      where: { id },
      data: {
        status: 'finalized',
      },
    });
  }

  async deleteProfitLossReport(id: string) {
    const report = await this.prisma.profitLossReport.findUnique({
      where: { id },
    });

    if (!report) {
      throw new NotFoundException(`Profit & Loss report with ID "${id}" not found`);
    }

    if (report.status === 'finalized') {
      throw new BadRequestException('Cannot delete a finalized report');
    }

    return this.prisma.profitLossReport.delete({
      where: { id },
    });
  }

  // ==========================================================================
  // FINANCIAL METRICS CALCULATION
  // ==========================================================================

  async calculateProfitLossMetrics(
    periodStart: Date,
    periodEnd: Date,
  ): Promise<{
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
    priorPeriodRevenue: number;
    priorPeriodProfit: number;
    growthPercentage: number;
  }> {
    // Calculate revenue from sales
    const salesData = await this.prisma.sale.aggregate({
      where: {
        createdAt: {
          gte: periodStart,
          lte: periodEnd,
        },
        status: 'completed',
      },
      _sum: {
        totalAmount: true,
        taxAmount: true,
      },
      _count: true,
    });

    const productRevenue = Number(salesData._sum.totalAmount || 0) - Number(salesData._sum.taxAmount || 0);
    const serviceRevenue = 0; // Would need service sales data
    const otherRevenue = 0; // Would need other income sources
    const totalRevenue = productRevenue + serviceRevenue + otherRevenue;

    // Calculate COGS
    const cogs = await this.calculateCOGS(periodStart, periodEnd);

    // Calculate operating expenses
    const operatingExpenses = await this.calculateOperatingExpenses(periodStart, periodEnd);
    const totalOperatingExpenses = operatingExpenses.total;

    // Calculate gross profit
    const grossProfit = totalRevenue - Number(cogs.cogs);
    const grossMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;

    // Calculate operating profit
    const operatingProfit = grossProfit - totalOperatingExpenses;
    const operatingMargin = totalRevenue > 0 ? (operatingProfit / totalRevenue) * 100 : 0;

    // Other income/expenses (placeholder)
    const otherIncome = 0;
    const otherExpenses = 0;

    // Calculate net profit
    const netProfit = operatingProfit + otherIncome - otherExpenses;
    const netMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    // Calculate prior period comparison
    const priorPeriodStart = new Date(periodStart);
    const priorPeriodEnd = new Date(periodStart);
    priorPeriodStart.setDate(periodStart.getDate() - (periodEnd.getTime() - periodStart.getTime()));

    const priorPeriodMetrics = await this.calculateProfitLossMetrics(priorPeriodStart, periodStart);

    const growthPercentage = priorPeriodMetrics.totalRevenue > 0
      ? ((totalRevenue - priorPeriodMetrics.totalRevenue) / priorPeriodMetrics.totalRevenue) * 100
      : 0;

    return {
      productRevenue,
      serviceRevenue,
      otherRevenue,
      totalRevenue,
      openingInventory: cogs.openingInventory,
      purchases: cogs.purchases,
      closingInventory: cogs.closingInventory,
      costOfGoodsSold: cogs.cogs,
      grossProfit,
      grossMargin,
      operatingExpenses: JSON.stringify(operatingExpenses.breakdown),
      totalOperatingExpenses,
      operatingProfit,
      operatingMargin,
      otherIncome,
      otherExpenses,
      netProfit,
      netMargin,
      priorPeriodRevenue: priorPeriodMetrics.totalRevenue,
      priorPeriodProfit: priorPeriodMetrics.netProfit,
      growthPercentage,
    };
  }

  async calculateCOGS(periodStart: Date, periodEnd: Date) {
    // Get opening inventory (inventory value at period start)
    const openingInventory = await this.getInventoryValueAtDate(periodStart);

    // Get purchases during period (from purchase orders received)
    const purchases = await this.prisma.purchaseOrder.aggregate({
      where: {
        receivedDate: {
          gte: periodStart,
          lte: periodEnd,
        },
        status: 'received',
      },
      _sum: {
        totalAmount: true,
      },
    });

    // Get closing inventory (inventory value at period end)
    const closingInventory = await this.getInventoryValueAtDate(periodEnd);

    // COGS = Opening Inventory + Purchases - Closing Inventory
    const cogs = openingInventory + Number(purchases._sum.totalAmount || 0) - closingInventory;

    return {
      openingInventory,
      purchases: Number(purchases._sum.totalAmount || 0),
      closingInventory,
      cogs,
    };
  }

  async calculateOperatingExpenses(periodStart: Date, periodEnd: Date) {
    // Get expenses from expense tracking
    const expenses = await this.prisma.expense.findMany({
      where: {
        expenseDate: {
          gte: periodStart,
          lte: periodEnd,
        },
        status: 'approved', // Only count approved expenses
      },
      include: {
        category: {
          select: {
            name: true,
          },
        },
      },
    });

    // Group by category
    const breakdown: Record<string, number> = {};
    let total = 0;

    expenses.forEach((expense) => {
      const categoryName = expense.category?.name || 'Other';
      breakdown[categoryName] = (breakdown[categoryName] || 0) + Number(expense.totalAmount);
      total += Number(expense.totalAmount);
    });

    return {
      total,
      breakdown,
    };
  }

  async getInventoryValueAtDate(date: Date) {
    // Get current inventory quantities
    const inventory = await this.prisma.inventory.findMany({
      include: {
        product: {
          select: {
            costPrice: true,
          },
        },
      },
    });

    // Calculate total inventory value
    const totalValue = inventory.reduce((sum, inv) => {
      return sum + (inv.quantity * Number(inv.product.costPrice));
    }, 0);

    return totalValue;
  }

  async getFinancialSummary(periodStart?: string, periodEnd?: string) {
    const start = periodStart ? new Date(periodStart) : new Date(new Date().setMonth(new Date().getMonth() - 1));
    const end = periodEnd ? new Date(periodEnd) : new Date();

    const metrics = await this.calculateProfitLossMetrics(start, end);

    return {
      period: this.formatPeriod(start, end),
      revenue: metrics.totalRevenue,
      cogs: metrics.costOfGoodsSold,
      grossProfit: metrics.grossProfit,
      grossMargin: metrics.grossMargin,
      operatingExpenses: metrics.totalOperatingExpenses,
      operatingProfit: metrics.operatingProfit,
      operatingMargin: metrics.operatingMargin,
      netProfit: metrics.netProfit,
      netMargin: metrics.netMargin,
      growthPercentage: metrics.growthPercentage,
    };
  }

  private formatPeriod(start: Date, end: Date): string {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short' };
    return `${start.toLocaleDateString('en-US', options)} - ${end.toLocaleDateString('en-US', options)}`;
  }

  private async generateReportNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');

    const lastReport = await this.prisma.profitLossReport.findFirst({
      where: {
        reportNumber: {
          startsWith: `PL-${year}-${month}-`,
        },
      },
      orderBy: {
        reportNumber: 'desc',
      },
    });

    let sequence = 1;
    if (lastReport) {
      const parts = lastReport.reportNumber.split('-');
      const lastSeq = parseInt(parts[parts.length - 1], 10);
      sequence = lastSeq + 1;
    }

    return `PL-${year}-${month}-${String(sequence).padStart(4, '0')}`;
  }
}
