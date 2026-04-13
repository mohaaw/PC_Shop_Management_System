import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { DiscountsService } from './discounts.service';
import { CreateDiscountDto, UpdateDiscountDto } from './dto';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { Public } from '../../decorators/public.decorator';

@ApiTags('Discounts')
@Controller('discounts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DiscountsController {
  constructor(private readonly discountsService: DiscountsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'List all discounts with pagination and filters' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  @ApiQuery({ name: 'search', required: false, type: String, example: 'Summer' })
  @ApiQuery({
    name: 'type',
    required: false,
    enum: ['percentage', 'fixed', 'bogo', 'bundle'],
  })
  @ApiQuery({
    name: 'applicableTo',
    required: false,
    enum: ['all', 'category', 'product', 'customer'],
  })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean, example: true })
  @ApiResponse({
    status: 200,
    description: 'List of discounts',
    schema: {
      example: {
        data: [
          {
            id: 'uuid',
            name: 'Summer Sale 2024',
            code: 'SUMMER2024',
            type: 'percentage',
            value: 20,
            applicableTo: 'all',
            isActive: true,
            startDate: '2024-06-01T00:00:00.000Z',
            endDate: '2024-08-31T23:59:59.000Z',
            createdAt: '2024-01-01T00:00:00.000Z',
          },
        ],
        meta: {
          total: 10,
          page: 1,
          limit: 20,
          totalPages: 1,
        },
      },
    },
  })
  async findAll(@Query() query: any) {
    const page = query.page ? parseInt(query.page, 10) : 1;
    const limit = query.limit ? parseInt(query.limit, 10) : 20;

    return this.discountsService.findAll({
      page,
      limit,
      search: query.search,
      type: query.type,
      applicableTo: query.applicableTo,
      isActive: query.isActive !== undefined ? query.isActive === 'true' : undefined,
      startDate: query.startDate,
      endDate: query.endDate,
    });
  }

  @Get('active')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all currently active discounts' })
  @ApiResponse({
    status: 200,
    description: 'List of active discounts',
    schema: {
      example: [
        {
          id: 'uuid',
          name: 'Summer Sale 2024',
          code: 'SUMMER2024',
          type: 'percentage',
          value: 20,
          applicableTo: 'all',
          startDate: '2024-06-01T00:00:00.000Z',
          endDate: '2024-08-31T23:59:59.000Z',
        },
      ],
    },
  })
  async getActiveDiscounts() {
    return this.discountsService.getActiveDiscounts();
  }

  @Get('validate/:code')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Validate a coupon code' })
  @ApiResponse({
    status: 200,
    description: 'Validation result',
    schema: {
      example: {
        isValid: true,
        discount: {
          id: 'uuid',
          name: 'Summer Sale 2024',
          code: 'SUMMER2024',
          type: 'percentage',
          value: 20,
        },
        message: 'Valid discount code',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid or expired code' })
  async validateCode(@Param('code') code: string) {
    return this.discountsService.validateCode(code);
  }

  @Post('apply')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Apply discount to cart items' })
  @ApiResponse({
    status: 200,
    description: 'Applied discount details',
    schema: {
      example: {
        discountId: 'uuid',
        discountName: 'Summer Sale 2024',
        discountCode: 'SUMMER2024',
        discountType: 'percentage',
        discountValue: 20,
        applicableItems: ['product-uuid-1', 'product-uuid-2'],
        totalDiscount: 50,
        finalTotal: 200,
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid code or cart' })
  async applyToCart(
    @Body() body: { code: string; cartItems: Array<{ productId: string; quantity: number; unitPrice: number; categoryId?: string }> },
  ) {
    return this.discountsService.applyToCart(body.code, body.cartItems);
  }

  @Get('category/:categoryId')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get discounts for a specific category' })
  @ApiResponse({
    status: 200,
    description: 'List of discounts for category',
  })
  async getByCategory(@Param('categoryId', ParseUUIDPipe) categoryId: string) {
    return this.discountsService.getByCategory(categoryId);
  }

  @Get('product/:productId')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get discounts for a specific product' })
  @ApiResponse({
    status: 200,
    description: 'List of discounts for product',
  })
  async getByProduct(@Param('productId', ParseUUIDPipe) productId: string) {
    return this.discountsService.getByProduct(productId);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get a single discount by ID' })
  @ApiResponse({
    status: 200,
    description: 'Discount details',
    schema: {
      example: {
        id: 'uuid',
        name: 'Summer Sale 2024',
        code: 'SUMMER2024',
        type: 'percentage',
        value: 20,
        applicableTo: 'all',
        minimumPurchase: 0,
        maximumUses: 1000,
        currentUses: 50,
        startDate: '2024-06-01T00:00:00.000Z',
        endDate: '2024-08-31T23:59:59.000Z',
        isActive: true,
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Discount not found' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.discountsService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new discount' })
  @ApiResponse({
    status: 201,
    description: 'Discount created successfully',
    schema: {
      example: {
        id: 'uuid',
        name: 'Summer Sale 2024',
        code: 'SUMMER2024',
        type: 'percentage',
        value: 20,
        applicableTo: 'all',
        isActive: true,
        startDate: '2024-06-01T00:00:00.000Z',
        endDate: '2024-08-31T23:59:59.000Z',
        createdAt: '2024-01-01T00:00:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 409, description: 'Discount code already exists' })
  async create(@Body() createDiscountDto: CreateDiscountDto) {
    return this.discountsService.create(createDiscountDto);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update an existing discount' })
  @ApiResponse({
    status: 200,
    description: 'Discount updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Discount not found' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 409, description: 'Discount code already exists' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDiscountDto: UpdateDiscountDto,
  ) {
    return this.discountsService.update(id, updateDiscountDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Soft delete a discount (set as inactive)' })
  @ApiResponse({
    status: 200,
    description: 'Discount deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Discount not found' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.discountsService.remove(id);
  }
}
