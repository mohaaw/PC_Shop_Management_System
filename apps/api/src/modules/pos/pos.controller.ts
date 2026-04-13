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
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PosService } from './pos.service';
import { CreateCartDto, AddToCartDto, UpdateCartItemDto } from './dto/create-cart.dto';
import { CheckoutDto, HoldCartDto } from './dto/checkout.dto';
import { ProcessReturnDto } from './dto/return.dto';
import { BarcodeScanDto } from './dto/barcode.dto';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';

@ApiTags('POS')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('pos')
export class PosController {
  constructor(private readonly posService: PosService) {}

  @Post('cart')
  @ApiOperation({ summary: 'Create a new shopping cart' })
  @ApiResponse({ status: 201, description: 'Cart created successfully' })
  async createCart(@Body() dto: CreateCartDto) {
    return this.posService.createCart(dto);
  }

  @Get('cart/:cartId')
  @ApiOperation({ summary: 'Get cart by ID' })
  @ApiResponse({ status: 200, description: 'Cart retrieved successfully' })
  async getCart(@Param('cartId') cartId: string) {
    return this.posService.getCart(cartId);
  }

  @Post('cart/:cartId/items')
  @ApiOperation({ summary: 'Add item to cart' })
  @ApiResponse({ status: 200, description: 'Item added to cart' })
  async addToCart(
    @Param('cartId') cartId: string,
    @Body() dto: AddToCartDto,
  ) {
    return this.posService.addToCart(cartId, {
      productId: dto.productId,
      quantity: dto.quantity,
    });
  }

  @Put('cart/:cartId/items/:productId')
  @ApiOperation({ summary: 'Update item quantity in cart' })
  @ApiResponse({ status: 200, description: 'Cart updated successfully' })
  async updateCartItem(
    @Param('cartId') cartId: string,
    @Param('productId') productId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.posService.updateCartItem(cartId, productId, dto.quantity ?? 1);
  }

  @Delete('cart/:cartId/items/:productId')
  @ApiOperation({ summary: 'Remove item from cart' })
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Item removed from cart' })
  async removeFromCart(
    @Param('cartId') cartId: string,
    @Param('productId') productId: string,
  ) {
    return this.posService.removeFromCart(cartId, productId);
  }

  @Post('cart/:cartId/discount')
  @ApiOperation({ summary: 'Apply discount code to cart' })
  @ApiResponse({ status: 200, description: 'Discount applied successfully' })
  async applyDiscount(
    @Param('cartId') cartId: string,
    @Body('discountCode') discountCode: string,
  ) {
    return this.posService.applyDiscount(cartId, discountCode);
  }

  @Post('checkout')
  @ApiOperation({ summary: 'Process checkout and create sale' })
  @ApiResponse({ status: 201, description: 'Checkout completed successfully' })
  async checkout(@Body() dto: CheckoutDto) {
    return this.posService.checkout(dto);
  }

  @Post('cart/:cartId/hold')
  @ApiOperation({ summary: 'Hold cart for later' })
  @ApiResponse({ status: 200, description: 'Cart held successfully' })
  async holdCart(
    @Param('cartId') cartId: string,
    @Body() dto: HoldCartDto,
  ) {
    return this.posService.holdCart(cartId, dto.reason);
  }

  @Post('cart/restore/:heldCartId')
  @ApiOperation({ summary: 'Restore held cart' })
  @ApiResponse({ status: 200, description: 'Cart restored successfully' })
  async restoreCart(@Param('heldCartId') heldCartId: string) {
    return this.posService.restoreCart(heldCartId);
  }

  @Get('cart/held')
  @ApiOperation({ summary: 'Get all held carts' })
  @ApiResponse({ status: 200, description: 'Held carts retrieved successfully' })
  async getHeldCarts() {
    return this.posService.getHeldCarts();
  }

  @Post('return')
  @ApiOperation({ summary: 'Process sale return' })
  @ApiResponse({ status: 201, description: 'Return processed successfully' })
  async processReturn(@Body() dto: ProcessReturnDto) {
    return this.posService.processReturn(dto);
  }

  @Post('barcode/scan')
  @ApiOperation({ summary: 'Scan barcode and get product info' })
  @ApiResponse({ status: 200, description: 'Product found' })
  async scanBarcode(@Body() dto: BarcodeScanDto) {
    if (!dto.barcode) {
      throw new BadRequestException('Barcode is required');
    }
    return this.posService.lookupByBarcode(dto.barcode, dto.locationId);
  }

  @Get('products/search')
  @ApiOperation({ summary: 'Search products for POS' })
  @ApiResponse({ status: 200, description: 'Products found' })
  async searchProducts(
    @Query('q') query: string,
    @Query('locationId') locationId: string,
    @Query('limit') limit?: number,
  ) {
    return this.posService.searchProducts(query, locationId, limit ? parseInt(limit.toString(), 10) : 20);
  }

  @Get('products/category/:categoryId')
  @ApiOperation({ summary: 'Get products by category' })
  @ApiResponse({ status: 200, description: 'Products retrieved successfully' })
  async getProductsByCategory(
    @Param('categoryId') categoryId: string,
    @Query('locationId') locationId: string,
  ) {
    return this.posService.getProductsByCategory(categoryId, locationId);
  }
}
