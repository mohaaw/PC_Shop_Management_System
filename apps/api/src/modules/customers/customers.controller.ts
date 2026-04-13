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
  ParseBoolPipe,
  UseGuards,
  ParseEnumPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';
import { CustomersService } from './customers.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { CreateCustomerDto, UpdateCustomerDto } from './dto';

@ApiTags('Customers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all customers with pagination and filters' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'email', required: false, type: String })
  @ApiQuery({ name: 'phone', required: false, type: String })
  @ApiQuery({ name: 'loyaltyTier', required: false, enum: ['bronze', 'silver', 'gold', 'platinum'] })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiQuery({ name: 'minLoyaltyPoints', required: false, type: Number })
  @ApiQuery({ name: 'maxLoyaltyPoints', required: false, type: Number })
  @ApiQuery({ name: 'hasPurchases', required: false, type: Boolean })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  async findAll(
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 20,
    @Query('search') search?: string,
    @Query('email') email?: string,
    @Query('phone') phone?: string,
    @Query('loyaltyTier') loyaltyTier?: string,
    @Query('isActive', new ParseBoolPipe({ optional: true })) isActive?: boolean,
    @Query('minLoyaltyPoints', new ParseIntPipe({ optional: true })) minLoyaltyPoints?: number,
    @Query('maxLoyaltyPoints', new ParseIntPipe({ optional: true })) maxLoyaltyPoints?: number,
    @Query('hasPurchases', new ParseBoolPipe({ optional: true })) hasPurchases?: boolean,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.customersService.findAll({
      page,
      limit,
      search,
      email,
      phone,
      loyaltyTier,
      isActive,
      minLoyaltyPoints,
      maxLoyaltyPoints,
      hasPurchases,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });
  }

  @Get('search')
  @ApiOperation({ summary: 'Search customers by query' })
  @ApiQuery({ name: 'q', required: true, type: String })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async search(
    @Query('q') query: string,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 10,
  ) {
    return this.customersService.search(query, limit);
  }

  @Get('top')
  @ApiOperation({ summary: 'Get top customers by purchases' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getTopCustomers(
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 10,
  ) {
    return this.customersService.getTopCustomers(limit);
  }

  @Get('tier/:tier')
  @ApiOperation({ summary: 'Get customers by loyalty tier' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getByLoyaltyTier(
    @Param('tier', new ParseEnumPipe(['bronze', 'silver', 'gold', 'platinum'])) tier: string,
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 20,
  ) {
    return this.customersService.getByLoyaltyTier(tier, page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get customer by ID' })
  async findOne(@Param('id') id: string) {
    return this.customersService.findOne(id);
  }

  @Get(':id/purchase-history')
  @ApiOperation({ summary: 'Get customer purchase history' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getPurchaseHistory(
    @Param('id') id: string,
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 20,
  ) {
    return this.customersService.getPurchaseHistory(id, page, limit);
  }

  @Get(':id/statistics')
  @ApiOperation({ summary: 'Get customer statistics' })
  async getStatistics(@Param('id') id: string) {
    return this.customersService.getStatistics(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new customer' })
  @ApiBody({
    type: CreateCustomerDto,
    description: 'Customer creation data',
    examples: {
      example: {
        summary: 'New Customer',
        value: {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          phone: '+1-555-123-4567',
          address: '123 Main St',
          city: 'New York',
          country: 'USA',
          postalCode: '10001',
          notes: 'VIP customer',
        },
      },
    },
  })
  async create(@Body() data: CreateCustomerDto) {
    return this.customersService.create(data);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a customer' })
  @ApiBody({
    type: UpdateCustomerDto,
    description: 'Customer update data (all fields optional)',
    examples: {
      example: {
        summary: 'Update Customer',
        value: {
          firstName: 'John',
          lastName: 'Smith',
          email: 'john.smith@example.com',
          phone: '+1-555-987-6543',
          isActive: true,
        },
      },
    },
  })
  async update(@Param('id') id: string, @Body() data: UpdateCustomerDto) {
    return this.customersService.update(id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a customer (soft delete if has purchases)' })
  async delete(@Param('id') id: string) {
    return this.customersService.delete(id);
  }

  @Post(':id/loyalty/add')
  @ApiOperation({ summary: 'Add loyalty points to a customer' })
  @ApiQuery({ name: 'points', required: true, type: Number })
  @ApiQuery({ name: 'reason', required: false, type: String })
  async addLoyaltyPoints(
    @Param('id') id: string,
    @Query('points', new ParseIntPipe()) points: number,
    @Query('reason') reason?: string,
  ) {
    return this.customersService.addLoyaltyPoints(id, points, reason);
  }

  @Post(':id/loyalty/deduct')
  @ApiOperation({ summary: 'Deduct loyalty points from a customer' })
  @ApiQuery({ name: 'points', required: true, type: Number })
  @ApiQuery({ name: 'reason', required: false, type: String })
  async deductLoyaltyPoints(
    @Param('id') id: string,
    @Query('points', new ParseIntPipe()) points: number,
    @Query('reason') reason?: string,
  ) {
    return this.customersService.deductLoyaltyPoints(id, points, reason);
  }

  @Post(':id/loyalty/redeem')
  @ApiOperation({ summary: 'Redeem loyalty points' })
  @ApiQuery({ name: 'points', required: true, type: Number })
  @ApiQuery({ name: 'saleId', required: false, type: String })
  async redeemLoyaltyPoints(
    @Param('id') id: string,
    @Query('points', new ParseIntPipe()) points: number,
    @Query('saleId') saleId?: string,
  ) {
    return this.customersService.redeemLoyaltyPoints(id, points, saleId);
  }
}
