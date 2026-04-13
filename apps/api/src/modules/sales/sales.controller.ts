import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  ParseEnumPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { SalesService } from './sales.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';

type SaleStatus = 'pending' | 'completed' | 'cancelled' | 'refunded';
type PaymentStatus = 'pending' | 'paid' | 'partial' | 'refunded';

@ApiTags('Sales')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('sales')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all sales with pagination and filters' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'completed', 'cancelled', 'refunded'] })
  @ApiQuery({ name: 'paymentStatus', required: false, enum: ['pending', 'paid', 'partial', 'refunded'] })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  async findAll(
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 20,
    @Query('status') status?: SaleStatus,
    @Query('paymentStatus') paymentStatus?: PaymentStatus,
    @Query('locationId') locationId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('search') search?: string,
  ) {
    return this.salesService.findAll({
      page,
      limit,
      status,
      paymentStatus,
      locationId,
      customerId: undefined,
      employeeId: undefined,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      search,
    });
  }

  @Get('today')
  @ApiOperation({ summary: "Get today's sales" })
  async getTodaySales(@Query('locationId') locationId?: string) {
    return this.salesService.getTodaySales(locationId);
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get sales statistics' })
  @ApiQuery({ name: 'startDate', required: true, type: String })
  @ApiQuery({ name: 'endDate', required: true, type: String })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  async getStatistics(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('locationId') locationId?: string,
  ) {
    return this.salesService.getStatistics(
      new Date(startDate),
      new Date(endDate),
      locationId,
    );
  }

  @Get('recent')
  @ApiOperation({ summary: 'Get recent sales for dashboard' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getRecentSales(
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 10,
    @Query('locationId') locationId?: string,
  ) {
    return this.salesService.getRecentSales(limit, locationId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get sale by ID' })
  async findOne(@Param('id') id: string) {
    return this.salesService.findOne(id);
  }

  @Get('invoice/:invoiceNumber')
  @ApiOperation({ summary: 'Get sale by invoice number' })
  async findByInvoiceNumber(@Param('invoiceNumber') invoiceNumber: string) {
    return this.salesService.findByInvoiceNumber(invoiceNumber);
  }

  @Get(':id/invoice-data')
  @ApiOperation({ summary: 'Generate invoice data for PDF' })
  async generateInvoiceData(@Param('id') id: string) {
    return this.salesService.generateInvoiceData(id);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel a sale' })
  async cancelSale(
    @Param('id') id: string,
    @Body('reason') reason?: string,
  ) {
    return this.salesService.cancelSale(id, reason);
  }

  @Put(':id/payment-status')
  @ApiOperation({ summary: 'Update sale payment status' })
  async updatePaymentStatus(
    @Param('id') id: string,
    @Body('paymentStatus') paymentStatus: PaymentStatus,
  ) {
    return this.salesService.updatePaymentStatus(id, paymentStatus);
  }

  @Post(':id/payment')
  @ApiOperation({ summary: 'Add payment to sale' })
  async addPayment(
    @Param('id') id: string,
    @Body('amount') amount: number,
    @Body('method') method: string,
    @Body('reference') reference?: string,
  ) {
    return this.salesService.addPayment(id, amount, method, reference);
  }

  @Get(':id/returns')
  @ApiOperation({ summary: 'Get sale returns' })
  async getSaleReturns(@Param('id') id: string) {
    return this.salesService.getSaleReturns(id);
  }
}
