import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Param,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard summary statistics' })
  async getDashboardSummary(@Query('locationId') locationId?: string) {
    return this.reportsService.getDashboardSummary(locationId);
  }

  @Get('sales')
  @ApiOperation({ summary: 'Generate sales report' })
  @ApiQuery({ name: 'period', required: false, enum: ['today', 'yesterday', 'week', 'month', 'quarter', 'year'] })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiQuery({ name: 'locationId', required: false })
  @ApiQuery({ name: 'employeeId', required: false })
  @ApiQuery({ name: 'customerId', required: false })
  @ApiQuery({ name: 'paymentMethod', required: false })
  @ApiQuery({ name: 'status', required: false })
  async getSalesReport(
    @Query('period') period: string = 'month',
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('locationId') locationId?: string,
    @Query('employeeId') employeeId?: string,
    @Query('customerId') customerId?: string,
    @Query('paymentMethod') paymentMethod?: string,
    @Query('status') status?: string,
  ) {
    const filters = {
      locationId,
      employeeId,
      customerId,
      paymentMethod,
      status,
    };

    const customRange = startDate && endDate ? { startDate, endDate } : undefined;

    return this.reportsService.getSalesReport(period, filters, customRange);
  }

  @Get('inventory')
  @ApiOperation({ summary: 'Generate inventory report' })
  @ApiQuery({ name: 'locationId', required: false })
  async getInventoryReport(@Query('locationId') locationId?: string) {
    return this.reportsService.getInventoryReport(locationId);
  }

  @Get('customers')
  @ApiOperation({ summary: 'Generate customer report' })
  @ApiQuery({ name: 'period', required: false, enum: ['today', 'yesterday', 'week', 'month', 'quarter', 'year'] })
  async getCustomerReport(@Query('period') period: string = 'month') {
    return this.reportsService.getCustomerReport(period);
  }

  @Get('employees')
  @ApiOperation({ summary: 'Generate employee performance report' })
  @ApiQuery({ name: 'period', required: false, enum: ['today', 'yesterday', 'week', 'month', 'quarter', 'year'] })
  async getEmployeeReport(@Query('period') period: string = 'month') {
    return this.reportsService.getEmployeeReport(period);
  }

  @Get('financial')
  @ApiOperation({ summary: 'Generate financial report' })
  @ApiQuery({ name: 'period', required: false, enum: ['today', 'yesterday', 'week', 'month', 'quarter', 'year'] })
  async getFinancialReport(@Query('period') period: string = 'month') {
    return this.reportsService.getFinancialReport(period);
  }

  @Get('export/:type')
  @ApiOperation({ summary: 'Export report data' })
  @ApiQuery({ name: 'period', required: false })
  @ApiQuery({ name: 'format', required: false, enum: ['json', 'csv'] })
  async exportReport(
    @Param('type') type: string,
    @Query('period') period: string = 'month',
    @Query('format') format: string = 'json',
  ) {
    let data: any;

    switch (type) {
      case 'sales':
        data = await this.reportsService.getSalesReport(period);
        break;
      case 'inventory':
        data = await this.reportsService.getInventoryReport();
        break;
      case 'customers':
        data = await this.reportsService.getCustomerReport(period);
        break;
      case 'employees':
        data = await this.reportsService.getEmployeeReport(period);
        break;
      case 'financial':
        data = await this.reportsService.getFinancialReport(period);
        break;
      default:
        throw new BadRequestException(`Unknown report type: ${type}`);
    }

    if (format === 'csv') {
      // Convert to CSV format
      const csv = this.convertToCSV(data);
      return {
        format: 'csv',
        data: csv,
        filename: `${type}-report-${period}-${new Date().toISOString().split('T')[0]}.csv`,
      };
    }

    return {
      format: 'json',
      data,
      filename: `${type}-report-${period}-${new Date().toISOString().split('T')[0]}.json`,
    };
  }

  @Get('scheduled')
  @ApiOperation({ summary: 'Get scheduled reports' })
  async getScheduledReports() {
    // Return list of scheduled reports (would be stored in database)
    return {
      scheduled: [
        {
          id: '1',
          name: 'Daily Sales Summary',
          type: 'sales',
          period: 'today',
          schedule: 'daily',
          time: '08:00',
          recipients: ['manager@pcshop.com'],
          enabled: true,
        },
        {
          id: '2',
          name: 'Weekly Inventory Report',
          type: 'inventory',
          period: 'week',
          schedule: 'weekly',
          day: 'monday',
          time: '09:00',
          recipients: ['warehouse@pcshop.com'],
          enabled: true,
        },
        {
          id: '3',
          name: 'Monthly Financial Summary',
          type: 'financial',
          period: 'month',
          schedule: 'monthly',
          day: 1,
          time: '10:00',
          recipients: ['owner@pcshop.com', 'accountant@pcshop.com'],
          enabled: true,
        },
      ],
    };
  }

  @Post('scheduled')
  @ApiOperation({ summary: 'Create scheduled report' })
  async createScheduledReport(
    @Body()
    body: {
      name: string;
      type: string;
      period: string;
      schedule: string;
      recipients: string[];
      filters?: any;
    },
  ) {
    // Would save to database
    return {
      message: 'Scheduled report created successfully',
      report: {
        id: Date.now().toString(),
        ...body,
        enabled: true,
        createdAt: new Date().toISOString(),
      },
    };
  }

  @Get('trends/:metric')
  @ApiOperation({ summary: 'Get trend data for a specific metric' })
  @ApiQuery({ name: 'period', required: false })
  async getTrends(
    @Param('metric') metric: string,
    @Query('period') period: string = 'month',
  ) {
    const dateRange = this.getDateRange(period);
    
    switch (metric) {
      case 'revenue':
        return this.getRevenueTrend(dateRange.startDate, dateRange.endDate);
      case 'orders':
        return this.getOrdersTrend(dateRange.startDate, dateRange.endDate);
      case 'customers':
        return this.getCustomersTrend(dateRange.startDate, dateRange.endDate);
      case 'products':
        return this.getProductsTrend(dateRange.startDate, dateRange.endDate);
      default:
        throw new BadRequestException(`Unknown metric: ${metric}`);
    }
  }

  private getDateRange(period: string) {
    const now = new Date();
    const startDate = new Date();

    switch (period) {
      case 'today':
        startDate.setHours(0, 0, 0, 0);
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

  private async getRevenueTrend(startDate: Date, endDate: Date) {
    // This would query the database for revenue trend
    // Simplified implementation
    return {
      metric: 'revenue',
      period: { start: startDate, end: endDate },
      data: [], // Would be populated from database
      trend: 'up',
      changePercent: 0,
    };
  }

  private async getOrdersTrend(startDate: Date, endDate: Date) {
    return {
      metric: 'orders',
      period: { start: startDate, end: endDate },
      data: [],
      trend: 'up',
      changePercent: 0,
    };
  }

  private async getCustomersTrend(startDate: Date, endDate: Date) {
    return {
      metric: 'customers',
      period: { start: startDate, end: endDate },
      data: [],
      trend: 'up',
      changePercent: 0,
    };
  }

  private async getProductsTrend(startDate: Date, endDate: Date) {
    return {
      metric: 'products',
      period: { start: startDate, end: endDate },
      data: [],
      trend: 'stable',
      changePercent: 0,
    };
  }

  private convertToCSV(data: any): string {
    // Simple CSV conversion for summary data
    if (data.summary) {
      const rows = [['Metric', 'Value']];
      for (const [key, value] of Object.entries(data.summary)) {
        rows.push([key, String(value)]);
      }
      return rows.map(row => row.join(',')).join('\n');
    }
    return JSON.stringify(data);
  }
}
