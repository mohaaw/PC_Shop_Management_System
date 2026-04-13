import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { ICart, ICartItem, ICheckoutResult, IHeldCart } from './interfaces/cart.interface';
import { CreateCartDto, CartItemDto } from './dto/create-cart.dto';
import { CheckoutDto, PaymentDto } from './dto/checkout.dto';
import { ProcessReturnDto } from './dto/return.dto';

@Injectable()
export class PosService {
  private carts: Map<string, ICart> = new Map();
  private heldCarts: Map<string, IHeldCart> = new Map();

  constructor(private prisma: PrismaService) {}

  /**
   * Create a new shopping cart
   */
  async createCart(dto: CreateCartDto): Promise<ICart> {
    const cartId = this.generateCartId();

    const cart: ICart = {
      id: cartId,
      customerId: dto.customerId,
      locationId: dto.locationId ?? 'DEFAULT',
      employeeId: dto.employeeId ?? 'system',
      items: [],
      subtotal: 0,
      discountAmount: 0,
      taxAmount: 0,
      total: 0,
      notes: dto.notes,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Add items to cart
    if (dto.items) {
      for (const itemDto of dto.items) {
        await this.addToCart(cartId, itemDto);
      }
    }

    this.carts.set(cartId, cart);
    return this.getCart(cartId);
  }

  /**
   * Get cart by ID
   */
  getCart(cartId: string): ICart {
    const cart = this.carts.get(cartId);
    if (!cart) {
      throw new NotFoundException(`Cart ${cartId} not found`);
    }
    return cart;
  }

  /**
   * Add item to cart
   */
  async addToCart(cartId: string, itemDto: CartItemDto): Promise<ICart> {
    if (!itemDto.productId) {
      throw new BadRequestException('Product ID is required');
    }

    const cart = this.getCart(cartId);
    const quantity = itemDto.quantity ?? 1;

    // Fetch product details
    const product = await this.prisma.product.findUnique({
      where: { id: itemDto.productId },
      include: {
        inventory: {
          where: { locationId: cart.locationId },
        },
      },
    });

    if (!product) {
      throw new NotFoundException(`Product ${itemDto.productId} not found`);
    }

    if (!product.isActive) {
      throw new BadRequestException(`Product ${product.name} is not active`);
    }

    // Check stock
    const inventory = product.inventory[0];
    const availableStock = inventory ? inventory.quantity - inventory.reservedQuantity : 0;

    if (availableStock < quantity) {
      throw new BadRequestException(
        `Insufficient stock for ${product.name}. Available: ${availableStock}`,
      );
    }

    // Check if item already in cart
    const existingItemIndex = cart.items.findIndex(
      (item: ICartItem) => item.productId === itemDto.productId,
    );

    const taxAmount = product.sellingPrice.toNumber() * product.taxRate.toNumber() / 100;
    const itemTotal = (product.sellingPrice.toNumber() + taxAmount) * quantity;

    if (existingItemIndex >= 0) {
      // Update existing item
      const existingItem = cart.items[existingItemIndex];
      const newQuantity = existingItem.quantity + quantity;

      if (availableStock < newQuantity) {
        throw new BadRequestException(
          `Insufficient stock for ${product.name}. Available: ${availableStock}`,
        );
      }

      existingItem.quantity = newQuantity;
      existingItem.total = (product.sellingPrice.toNumber() + taxAmount) * newQuantity;
    } else {
      // Add new item
      const cartItem: ICartItem = {
        id: this.generateItemId(),
        productId: product.id,
        name: product.name,
        sku: product.sku,
        barcode: product.barcode || undefined,
        price: product.sellingPrice.toNumber(),
        costPrice: product.costPrice.toNumber(),
        quantity: quantity,
        discount: 0,
        tax: taxAmount,
        total: itemTotal,
        stock: availableStock,
        trackSerial: product.trackSerial,
        serialNumbers: itemDto.serialNumberId ? [itemDto.serialNumberId] : undefined,
      };

      cart.items.push(cartItem);
    }

    cart.updatedAt = new Date();
    this.calculateTotals(cart);
    this.carts.set(cartId, cart);

    return cart;
  }

  /**
   * Update item quantity in cart
   */
  async updateCartItem(cartId: string, productId: string, quantity: number): Promise<ICart> {
    const cart = this.getCart(cartId);

    const itemIndex = cart.items.findIndex((item: ICartItem) => item.productId === productId);
    if (itemIndex === -1) {
      throw new NotFoundException(`Item not found in cart`);
    }

    if (quantity <= 0) {
      return this.removeFromCart(cartId, productId);
    }

    // Check stock
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: {
        inventory: {
          where: { locationId: cart.locationId },
        },
      },
    });

    if (!product) {
      throw new NotFoundException(`Product ${productId} not found`);
    }

    const inventory = product.inventory[0];
    const availableStock = inventory ? inventory.quantity - inventory.reservedQuantity : 0;

    if (availableStock < quantity) {
      throw new BadRequestException(
        `Insufficient stock for ${product.name}. Available: ${availableStock}`,
      );
    }

    const item = cart.items[itemIndex];
    item.quantity = quantity;
    item.total = (item.price + item.tax) * quantity;

    cart.updatedAt = new Date();
    this.calculateTotals(cart);
    this.carts.set(cartId, cart);

    return cart;
  }

  /**
   * Remove item from cart
   */
  removeFromCart(cartId: string, productId: string): ICart {
    const cart = this.getCart(cartId);
    cart.items = cart.items.filter((item: ICartItem) => item.productId !== productId);
    cart.updatedAt = new Date();
    this.calculateTotals(cart);
    this.carts.set(cartId, cart);
    return cart;
  }

  /**
   * Apply discount to cart
   */
  async applyDiscount(cartId: string, discountCode: string): Promise<ICart> {
    const cart = this.getCart(cartId);

    const discount = await this.prisma.discount.findFirst({
      where: {
        code: discountCode,
        isActive: true,
        startDate: { lte: new Date() },
        endDate: { gte: new Date() },
        currentUses: {
          lt: this.prisma.discount.fields.maximumUses || Infinity,
        },
      },
    });

    if (!discount) {
      throw new NotFoundException('Invalid or expired discount code');
    }

    cart.discountAmount = this.calculateDiscountValue(discount.value.toNumber(), discount.type, cart.subtotal);
    this.calculateTotals(cart);
    this.carts.set(cartId, cart);

    return cart;
  }

  /**
   * Process checkout and create sale
   */
  async checkout(dto: CheckoutDto): Promise<ICheckoutResult> {
    if (!dto.cartId) {
      throw new BadRequestException('Cart ID is required');
    }

    const cart = this.getCart(dto.cartId);

    if (cart.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    // Validate payments
    const payments = dto.payments || [];
    const totalPaid = payments.reduce((sum: number, p: PaymentDto) => sum + (p.amount ?? 0), 0);
    if (totalPaid < cart.total) {
      throw new BadRequestException(
        `Insufficient payment. Total: ${cart.total.toFixed(2)}, Paid: ${totalPaid.toFixed(2)}`,
      );
    }

    const change = totalPaid - cart.total;

    // Generate invoice number
    const locationId = dto.locationId ?? 'DEFAULT';
    const invoiceNumber = await this.generateInvoiceNumber(locationId);

    // Create sale transaction
    const sale = await this.prisma.$transaction(async (tx: any) => {
      // Create sale record
      const sale = await tx.sale.create({
        data: {
          invoiceNumber,
          locationId: locationId,
          customerId: dto.customerId || undefined,
          employeeId: dto.employeeId,
          subtotal: cart.subtotal,
          discountAmount: cart.discountAmount,
          taxAmount: cart.taxAmount,
          totalAmount: cart.total,
          paidAmount: totalPaid,
          changeAmount: change,
          status: 'completed',
          paymentStatus: 'paid',
          paymentMethod: payments.length > 1 ? 'split' : (payments[0]?.method ?? 'cash'),
          notes: dto.notes,
        },
      });

      // Create sale items and update inventory
      for (const cartItem of cart.items) {
        await tx.saleItem.create({
          data: {
            saleId: sale.id,
            productId: cartItem.productId,
            quantity: cartItem.quantity,
            unitPrice: cartItem.price,
            discountAmount: cartItem.discount,
            taxAmount: cartItem.tax * cartItem.quantity,
            totalAmount: cartItem.total,
          },
        });

        // Update inventory
        await tx.inventory.updateMany({
          where: {
            productId: cartItem.productId,
            locationId: dto.locationId,
          },
          data: {
            quantity: {
              decrement: cartItem.quantity,
            },
          },
        });

        // Create stock movement record
        const inventory = await tx.inventory.findFirst({
          where: {
            productId: cartItem.productId,
            locationId: dto.locationId,
          },
        });

        if (inventory) {
          await tx.stockMovement.create({
            data: {
              inventoryId: inventory.id,
              type: 'sale',
              quantity: -cartItem.quantity,
              previousQty: inventory.quantity + cartItem.quantity,
              newQty: inventory.quantity,
              referenceType: 'sale',
              referenceId: sale.id,
            },
          });
        }

        // Update customer loyalty points if applicable
        if (dto.customerId) {
          const pointsEarned = Math.floor(cart.total);
          await tx.customer.update({
            where: { id: dto.customerId },
            data: {
              loyaltyPoints: {
                increment: pointsEarned,
              },
              totalPurchases: {
                increment: cart.total,
              },
              lastPurchaseAt: new Date(),
            },
          });
        }
      }

      // Create payment records
      if (dto.payments) {
        for (const payment of dto.payments) {
          await tx.payment.create({
            data: {
              saleId: sale.id,
              amount: payment.amount ?? 0,
              method: payment.method ?? 'cash',
              reference: payment.reference,
              notes: payment.notes,
            },
          });
        }
      }

      // Update discount usage if applicable
      if (cart.discountAmount > 0) {
        // Find and update discount (simplified - in production would track which discount was used)
      }

      return sale;
    });

    // Remove cart from memory
    if (dto.cartId) {
      this.carts.delete(dto.cartId);
    }

    return {
      saleId: sale.id,
      invoiceNumber: sale.invoiceNumber,
      total: sale.totalAmount.toNumber(),
      paid: sale.paidAmount.toNumber(),
      change: sale.changeAmount.toNumber(),
      payments: payments.map((p) => ({
        amount: p.amount ?? 0,
        method: p.method ?? 'cash',
        reference: p.reference,
        notes: p.notes,
      })),
    };
  }

  /**
   * Hold cart for later
   */
  holdCart(cartId: string, reason?: string): IHeldCart {
    const cart = this.getCart(cartId);

    const heldCart: IHeldCart = {
      id: this.generateHeldCartId(),
      cart: { ...cart },
      reason,
      heldAt: new Date(),
      heldBy: cart.employeeId,
    };

    this.heldCarts.set(heldCart.id, heldCart);
    this.carts.delete(cartId);

    return heldCart;
  }

  /**
   * Restore held cart
   */
  restoreCart(heldCartId: string): ICart {
    const heldCart = this.heldCarts.get(heldCartId);
    if (!heldCart) {
      throw new NotFoundException('Held cart not found');
    }

    const cart = heldCart.cart;
    cart.isHeld = false;
    cart.holdReason = undefined;
    cart.updatedAt = new Date();

    const newCartId = this.generateCartId();
    cart.id = newCartId;

    this.carts.set(newCartId, cart);
    this.heldCarts.delete(heldCartId);

    return cart;
  }

  /**
   * Get all held carts
   */
  getHeldCarts(): IHeldCart[] {
    return Array.from(this.heldCarts.values());
  }

  /**
   * Process sale return
   */
  async processReturn(dto: ProcessReturnDto): Promise<any> {
    const sale = await this.prisma.sale.findUnique({
      where: { id: dto.saleId },
      include: {
        items: true,
        location: true,
      },
    });

    if (!sale) {
      throw new NotFoundException('Sale not found');
    }

    if (sale.status === 'refunded' || sale.status === 'cancelled') {
      throw new BadRequestException('Sale cannot be returned');
    }

    // Generate return number
    const returnNumber = await this.generateReturnNumber(sale.locationId);

    // Calculate refund amount
    let totalRefund = 0;
    const returnItems: Array<{ saleItemId: string; quantity: number; condition: string; refundAmount: number }> = [];

    // Handle optional items array
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Return items are required');
    }

    for (const itemDto of dto.items) {
      // Skip items without required fields
      if (!itemDto.saleItemId || !itemDto.quantity) continue;
      
      const saleItem = sale.items.find((item: any) => item.id === itemDto.saleItemId);
      if (!saleItem) {
        throw new NotFoundException(`Sale item ${itemDto.saleItemId} not found`);
      }

      const itemRefund = saleItem.totalAmount.toNumber() / saleItem.quantity * itemDto.quantity;
      totalRefund += itemRefund;

      returnItems.push({
        saleItemId: itemDto.saleItemId,
        quantity: itemDto.quantity,
        condition: itemDto.condition || 'good',
        refundAmount: itemRefund,
      });

      // Restock inventory
      await this.prisma.inventory.updateMany({
        where: {
          productId: saleItem.productId,
          locationId: sale.locationId,
        },
        data: {
          quantity: {
            increment: itemDto.quantity,
          },
        },
      });
    }

    // Create return record
    const saleReturn = await this.prisma.$transaction(async (tx: any) => {
      const returnRecord = await tx.saleReturn.create({
        data: {
          returnNumber,
          saleId: dto.saleId,
          reason: dto.reason,
          status: 'completed',
          refundAmount: totalRefund,
          refundMethod: dto.refundMethod,
          notes: dto.notes,
        },
      });

      // Create return items
      for (const item of returnItems) {
        await tx.saleReturnItem.create({
          data: {
            returnId: returnRecord.id,
            saleItemId: item.saleItemId,
            quantity: item.quantity,
            condition: item.condition,
            refundAmount: item.refundAmount,
          },
        });
      }

      // Update sale status if fully returned
      const returnedItems = await tx.saleReturnItem.groupBy({
        by: ['saleItemId'],
        _sum: { quantity: true },
        where: { returnId: { not: returnRecord.id } },
      });

      // Check if all items are returned
      const allReturned = sale.items.every((item: any) => {
        const returned = returnedItems.find((r: any) => r.saleItemId === item.id);
        return returned && returned._sum.quantity === item.quantity;
      });

      if (allReturned) {
        await tx.sale.update({
          where: { id: dto.saleId },
          data: { status: 'refunded' },
        });
      }

      return returnRecord;
    });

    return {
      returnId: saleReturn.id,
      returnNumber: saleReturn.returnNumber,
      refundAmount: totalRefund,
    };
  }

  /**
   * Calculate cart totals
   */
  private calculateTotals(cart: ICart): void {
    cart.subtotal = cart.items.reduce((sum: number, item: ICartItem) => {
      return sum + item.price * item.quantity;
    }, 0);

    cart.taxAmount = cart.items.reduce((sum: number, item: ICartItem) => {
      return sum + item.tax * item.quantity;
    }, 0);

    cart.total = cart.subtotal + cart.taxAmount - cart.discountAmount;
  }

  /**
   * Calculate discount value based on type
   */
  private calculateDiscountValue(value: number, type: string, subtotal: number): number {
    if (type === 'percentage') {
      return (subtotal * value) / 100;
    }
    return value; // Fixed amount
  }

  /**
   * Generate unique IDs
   */
  private generateCartId(): string {
    return `cart_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateItemId(): string {
    return `item_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateHeldCartId(): string {
    return `held_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Generate invoice number
   */
  private async generateInvoiceNumber(locationId: string): Promise<string> {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
    
    const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    
    const count = await this.prisma.sale.count({
      where: {
        locationId,
        createdAt: {
          gte: today,
        },
      },
    });

    const sequence = (count + 1).toString().padStart(4, '0');
    return `INV-${dateStr}-${sequence}`;
  }

  /**
   * Generate return number
   */
  private async generateReturnNumber(locationId: string): Promise<string> {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
    
    const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    
    const count = await this.prisma.saleReturn.count({
      where: {
        sale: {
          locationId,
        },
        createdAt: {
          gte: today,
        },
      },
    });

    const sequence = (count + 1).toString().padStart(4, '0');
    return `RET-${dateStr}-${sequence}`;
  }

  /**
   * Lookup product by barcode
   */
  async lookupByBarcode(barcode: string, locationId?: string): Promise<any> {
    const product = await this.prisma.product.findFirst({
      where: {
        barcode,
        isActive: true,
      },
      include: {
        category: true,
        brand: true,
        inventory: locationId
          ? {
              where: { locationId },
            }
          : true,
      },
    });

    if (!product) {
      throw new NotFoundException(`Product with barcode ${barcode} not found`);
    }

    const inventory = product.inventory[0];
    const stock = inventory ? inventory.quantity - inventory.reservedQuantity : 0;

    return {
      productId: product.id,
      sku: product.sku,
      barcode: product.barcode,
      name: product.name,
      price: product.sellingPrice.toNumber(),
      stock,
      available: stock > 0,
      category: product.category?.name,
      brand: product.brand?.name,
      trackSerial: product.trackSerial,
    };
  }

  /**
   * Search products for POS
   */
  async searchProducts(query: string, locationId: string, limit: number = 20): Promise<any[]> {
    const products = await this.prisma.product.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: query } },
          { sku: { contains: query } },
          { barcode: { contains: query } },
        ],
      },
      include: {
        category: true,
        brand: true,
        inventory: {
          where: { locationId },
        },
      },
      take: limit,
    });

    return products.map((product: any) => {
      const inventory = product.inventory[0];
      const stock = inventory ? inventory.quantity - inventory.reservedQuantity : 0;

      return {
        id: product.id,
        sku: product.sku,
        barcode: product.barcode,
        name: product.name,
        price: product.sellingPrice.toNumber(),
        stock,
        available: stock > 0,
        category: product.category?.name,
        brand: product.brand?.name,
        trackSerial: product.trackSerial,
        image: product.images[0]?.url,
      };
    });
  }

  /**
   * Get products by category for POS
   */
  async getProductsByCategory(categoryId: string, locationId: string): Promise<any[]> {
    const products = await this.prisma.product.findMany({
      where: {
        isActive: true,
        categoryId,
      },
      include: {
        inventory: {
          where: { locationId },
        },
      },
    });

    return products.map((product: any) => {
      const inventory = product.inventory[0];
      const stock = inventory ? inventory.quantity - inventory.reservedQuantity : 0;

      return {
        id: product.id,
        sku: product.sku,
        barcode: product.barcode,
        name: product.name,
        price: product.sellingPrice.toNumber(),
        stock,
        available: stock > 0,
        image: product.images[0]?.url,
      };
    });
  }

  /**
   * Clear abandoned carts (older than 24 hours)
   */
  clearAbandonedCarts(): void {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    for (const [cartId, cart] of this.carts.entries()) {
      if (cart.updatedAt < twentyFourHoursAgo) {
        this.carts.delete(cartId);
      }
    }
  }
}
