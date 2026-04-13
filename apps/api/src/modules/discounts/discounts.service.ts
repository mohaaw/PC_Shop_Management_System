import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import {
  CreateDiscountDto,
  UpdateDiscountDto,
  DiscountType,
  DiscountApplicableTo,
} from './dto';

export interface DiscountQuery {
  page?: number;
  limit?: number;
  search?: string;
  type?: DiscountType;
  applicableTo?: DiscountApplicableTo;
  isActive?: boolean;
  startDate?: string;
  endDate?: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  unitPrice: number;
  categoryId?: string;
}

export interface AppliedDiscount {
  discountId: string;
  discountName: string;
  discountCode: string | null;
  discountType: DiscountType;
  discountValue: number;
  applicableItems: string[];
  totalDiscount: number;
  finalTotal: number;
}

export interface ValidationResult {
  isValid: boolean;
  discount?: any;
  message?: string;
  estimatedDiscount?: number;
}

@Injectable()
export class DiscountsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Get all discounts with pagination and filtering
   */
  async findAll(query: DiscountQuery = {}) {
    const {
      page = 1,
      limit = 20,
      search,
      type,
      applicableTo,
      isActive,
      startDate,
      endDate,
    } = query;

    const skip = (page - 1) * limit;
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (type) {
      where.type = type;
    }

    if (applicableTo) {
      where.applicableTo = applicableTo;
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    if (startDate || endDate) {
      where.startDate = {};
      if (startDate) {
        where.startDate.lte = new Date(startDate);
      }
      if (endDate) {
        where.endDate = {};
        where.endDate.gte = new Date(endDate);
      }
    }

    try {
      const [discounts, total] = await Promise.all([
        this.prisma.discount.findMany({
          where,
          skip,
          take: limit,
          include: {
            category: { select: { id: true, name: true } },
            product: { select: { id: true, name: true, sku: true } },
            customer: { select: { id: true, firstName: true, lastName: true } },
            discountProducts: {
              include: {
                product: { select: { id: true, name: true, sku: true } },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.discount.count({ where }),
      ]);

      return {
        data: discounts,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new InternalServerErrorException('Error fetching discounts');
    }
  }

  /**
   * Get a single discount by ID
   */
  async findOne(id: string) {
    try {
      const discount = await this.prisma.discount.findUnique({
        where: { id },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          product: { select: { id: true, name: true, sku: true } },
          customer: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
          discountProducts: {
            include: {
              product: { select: { id: true, name: true, sku: true } },
            },
          },
        },
      });

      if (!discount) {
        throw new NotFoundException(`Discount with ID ${id} not found`);
      }

      return discount;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Error fetching discount');
    }
  }

  /**
   * Create a new discount
   * SIMPLIFIED FOR PERSONAL USE - All fields optional with defaults
   */
  async create(dto: CreateDiscountDto) {
    try {
      // Validate applicableTo relationships
      await this.validateApplicableTo(dto);

      // Check if code already exists (if provided)
      if (dto.code) {
        const existingDiscount = await this.prisma.discount.findUnique({
          where: { code: dto.code },
        });

        if (existingDiscount) {
          throw new ConflictException('Discount code already exists');
        }
      }

      // Validate date range - use defaults if not provided
      const startDate = dto.startDate ? new Date(dto.startDate) : new Date();
      const endDate = dto.endDate ? new Date(dto.endDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days from now

      if (startDate >= endDate) {
        throw new BadRequestException('End date must be after start date');
      }

      // Create the discount - all fields optional with defaults
      const discount = await this.prisma.discount.create({
        data: {
          name: dto.name || 'Untitled Discount',
          code: dto.code,
          type: dto.type || 'percentage',
          value: dto.value || 0,
          applicableTo: dto.applicableTo || 'all',
          categoryId: dto.categoryId,
          productId: dto.productId,
          customerId: dto.customerId,
          minimumPurchase: dto.minimumPurchase || 0,
          maximumUses: dto.maximumUses,
          startDate,
          endDate,
          isActive: dto.isActive ?? true,
        },
        include: {
          category: { select: { id: true, name: true } },
          product: { select: { id: true, name: true } },
          customer: { select: { id: true, firstName: true, lastName: true } },
        },
      });

      return discount;
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Error creating discount');
    }
  }

  /**
   * Update an existing discount
   */
  async update(id: string, dto: UpdateDiscountDto) {
    try {
      // Check if discount exists
      const existingDiscount = await this.prisma.discount.findUnique({
        where: { id },
      });

      if (!existingDiscount) {
        throw new NotFoundException(`Discount with ID ${id} not found`);
      }

      // Validate applicableTo relationships if changed
      if (dto.applicableTo || dto.categoryId || dto.productId || dto.customerId) {
        await this.validateApplicableTo({
          applicableTo: dto.applicableTo || existingDiscount.applicableTo as DiscountApplicableTo,
          categoryId: dto.categoryId || existingDiscount.categoryId,
          productId: dto.productId || existingDiscount.productId,
          customerId: dto.customerId || existingDiscount.customerId,
        });
      }

      // Check if new code already exists
      if (dto.code && dto.code !== existingDiscount.code) {
        const existingCode = await this.prisma.discount.findUnique({
          where: { code: dto.code },
        });

        if (existingCode) {
          throw new ConflictException('Discount code already exists');
        }
      }

      // Validate date range if dates are being updated
      if (dto.startDate || dto.endDate) {
        const startDate = dto.startDate
          ? new Date(dto.startDate)
          : existingDiscount.startDate;
        const endDate = dto.endDate
          ? new Date(dto.endDate)
          : existingDiscount.endDate;

        if (startDate >= endDate) {
          throw new BadRequestException('End date must be after start date');
        }
      }

      // Update the discount
      const discount = await this.prisma.discount.update({
        where: { id },
        data: {
          ...dto,
          startDate: dto.startDate ? new Date(dto.startDate) : undefined,
          endDate: dto.endDate ? new Date(dto.endDate) : undefined,
        },
        include: {
          category: { select: { id: true, name: true } },
          product: { select: { id: true, name: true } },
          customer: { select: { id: true, firstName: true, lastName: true } },
        },
      });

      return discount;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Error updating discount');
    }
  }

  /**
   * Soft delete a discount (set isActive to false)
   */
  async remove(id: string) {
    try {
      const discount = await this.prisma.discount.findUnique({
        where: { id },
      });

      if (!discount) {
        throw new NotFoundException(`Discount with ID ${id} not found`);
      }

      // Soft delete by setting isActive to false
      return this.prisma.discount.update({
        where: { id },
        data: { isActive: false },
        include: {
          category: { select: { id: true, name: true } },
          product: { select: { id: true, name: true } },
          customer: { select: { id: true, firstName: true, lastName: true } },
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Error deleting discount');
    }
  }

  /**
   * Validate a coupon code
   */
  async validateCode(code: string): Promise<ValidationResult> {
    try {
      const discount = await this.prisma.discount.findUnique({
        where: { code },
        include: {
          category: { select: { id: true, name: true } },
          product: { select: { id: true, name: true } },
          customer: { select: { id: true, firstName: true, lastName: true } },
        },
      });

      if (!discount) {
        return {
          isValid: false,
          message: 'Invalid discount code',
        };
      }

      // Check if discount is active
      if (!discount.isActive) {
        return {
          isValid: false,
          message: 'This discount code is no longer active',
        };
      }

      // Check date range
      const now = new Date();
      if (now < discount.startDate) {
        return {
          isValid: false,
          message: `This discount starts on ${discount.startDate.toLocaleDateString()}`,
        };
      }

      if (now > discount.endDate) {
        return {
          isValid: false,
          message: 'This discount has expired',
        };
      }

      // Check maximum uses
      if (discount.maximumUses && discount.currentUses >= discount.maximumUses) {
        return {
          isValid: false,
          message: 'This discount code has reached its maximum usage limit',
        };
      }

      return {
        isValid: true,
        discount,
        message: 'Valid discount code',
      };
    } catch (error) {
      throw new InternalServerErrorException('Error validating discount code');
    }
  }

  /**
   * Apply discount to cart items
   */
  async applyToCart(code: string, cartItems: CartItem[]): Promise<AppliedDiscount> {
    try {
      // Validate the code first
      const validation = await this.validateCode(code);

      if (!validation.isValid || !validation.discount) {
        throw new BadRequestException(validation.message || 'Invalid discount code');
      }

      const discount = validation.discount;
      const now = new Date();

      // Check if discount is currently active
      if (
        !discount.isActive ||
        now < discount.startDate ||
        now > discount.endDate
      ) {
        throw new BadRequestException('Discount is not currently active');
      }

      // Calculate cart total
      const cartTotal = cartItems.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0,
      );

      // Check minimum purchase requirement
      if (discount.minimumPurchase > 0 && cartTotal < discount.minimumPurchase) {
        throw new BadRequestException(
          `Minimum purchase of $${discount.minimumPurchase} required`,
        );
      }

      // Filter applicable items based on discount type
      let applicableItems: string[] = [];
      let discountAmount = 0;

      switch (discount.applicableTo) {
        case DiscountApplicableTo.ALL:
          applicableItems = cartItems.map((item) => item.productId);
          discountAmount = this.calculateDiscountAmount(discount, cartTotal);
          break;

        case DiscountApplicableTo.CATEGORY: {
          const categoryItems = cartItems.filter(
            (item) => item.categoryId === discount.categoryId,
          );
          applicableItems = categoryItems.map((item) => item.productId);
          const categoryTotal = categoryItems.reduce(
            (sum, item) => sum + item.unitPrice * item.quantity,
            0,
          );
          discountAmount = this.calculateDiscountAmount(discount, categoryTotal);
          break;
        }

        case DiscountApplicableTo.PRODUCT: {
          const productItems = cartItems.filter(
            (item) => item.productId === discount.productId,
          );
          applicableItems = productItems.map((item) => item.productId);
          const productTotal = productItems.reduce(
            (sum, item) => sum + item.unitPrice * item.quantity,
            0,
          );
          discountAmount = this.calculateDiscountAmount(discount, productTotal);
          break;
        }

        case DiscountApplicableTo.CUSTOMER:
          // Customer-specific discounts apply to entire cart
          applicableItems = cartItems.map((item) => item.productId);
          discountAmount = this.calculateDiscountAmount(discount, cartTotal);
          break;
      }

      // Handle BOGO and Bundle discounts differently
      if (discount.type === DiscountType.BOGO) {
        // BOGO: Buy one get one free - apply to pairs of items
        const cheapestItem = cartItems.reduce((min, item) =>
          item.unitPrice < min.unitPrice ? item : min,
        );
        discountAmount = cheapestItem.unitPrice;
      }

      if (discount.type === DiscountType.BUNDLE) {
        // Bundle: Fixed discount when buying specific products together
        discountAmount = discount.value;
      }

      // Ensure discount doesn't exceed cart total
      discountAmount = Math.min(discountAmount, cartTotal);

      // Increment usage count
      await this.prisma.discount.update({
        where: { id: discount.id },
        data: { currentUses: discount.currentUses + 1 },
      });

      return {
        discountId: discount.id,
        discountName: discount.name,
        discountCode: discount.code,
        discountType: discount.type as DiscountType,
        discountValue: discount.value,
        applicableItems,
        totalDiscount: discountAmount,
        finalTotal: cartTotal - discountAmount,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error applying discount to cart');
    }
  }

  /**
   * Get all currently active discounts
   */
  async getActiveDiscounts() {
    try {
      const now = new Date();

      const discounts = await this.prisma.discount.findMany({
        where: {
          isActive: true,
          startDate: { lte: now },
          endDate: { gte: now },
          OR: [
            { maximumUses: null },
            { currentUses: { lt: this.prisma.discount.fields.maximumUses } },
          ],
        },
        include: {
          category: { select: { id: true, name: true } },
          product: { select: { id: true, name: true } },
          customer: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      return discounts;
    } catch (error) {
      throw new InternalServerErrorException('Error fetching active discounts');
    }
  }

  /**
   * Get discounts for a specific category
   */
  async getByCategory(categoryId: string) {
    try {
      const now = new Date();

      const discounts = await this.prisma.discount.findMany({
        where: {
          isActive: true,
          startDate: { lte: now },
          endDate: { gte: now },
          OR: [
            { applicableTo: DiscountApplicableTo.ALL },
            { applicableTo: DiscountApplicableTo.CATEGORY, categoryId },
          ],
        },
        include: {
          category: { select: { id: true, name: true } },
          product: { select: { id: true, name: true } },
        },
        orderBy: { value: 'desc' },
      });

      return discounts;
    } catch (error) {
      throw new InternalServerErrorException(
        'Error fetching discounts for category',
      );
    }
  }

  /**
   * Get discounts for a specific product
   */
  async getByProduct(productId: string) {
    try {
      const now = new Date();

      // First, get the product to find its category
      const product = await this.prisma.product.findUnique({
        where: { id: productId },
        select: { categoryId: true },
      });

      if (!product) {
        throw new NotFoundException(`Product with ID ${productId} not found`);
      }

      const discounts = await this.prisma.discount.findMany({
        where: {
          isActive: true,
          startDate: { lte: now },
          endDate: { gte: now },
          OR: [
            { applicableTo: DiscountApplicableTo.ALL },
            {
              applicableTo: DiscountApplicableTo.CATEGORY,
              categoryId: product.categoryId,
            },
            { applicableTo: DiscountApplicableTo.PRODUCT, productId },
          ],
        },
        include: {
          category: { select: { id: true, name: true } },
          product: { select: { id: true, name: true } },
        },
        orderBy: { value: 'desc' },
      });

      return discounts;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Error fetching discounts for product',
      );
    }
  }

  /**
   * Helper: Calculate discount amount based on type
   */
  private calculateDiscountAmount(discount: any, total: number): number {
    switch (discount.type) {
      case DiscountType.PERCENTAGE:
        return (total * discount.value) / 100;
      case DiscountType.FIXED:
        return Math.min(discount.value, total);
      case DiscountType.BOGO:
        // BOGO handled separately in applyToCart
        return 0;
      case DiscountType.BUNDLE:
        // Bundle handled separately in applyToCart
        return 0;
      default:
        return 0;
    }
  }

  /**
   * Helper: Validate applicableTo relationships
   * SIMPLIFIED FOR PERSONAL USE - Skip validation if applicableTo not provided
   */
  private async validateApplicableTo(dto: {
    applicableTo?: DiscountApplicableTo;
    categoryId?: string | null;
    productId?: string | null;
    customerId?: string | null;
  }): Promise<void> {
    const { applicableTo, categoryId, productId, customerId } = dto;

    // Skip validation if applicableTo not provided (will default to 'all')
    if (!applicableTo) return;

    switch (applicableTo) {
      case DiscountApplicableTo.CATEGORY: {
        if (!categoryId) {
          throw new BadRequestException(
            'categoryId is required when applicableTo is "category"',
          );
        }
        // Verify category exists
        const category = await this.prisma.category.findUnique({
          where: { id: categoryId },
        });
        if (!category) {
          throw new NotFoundException(`Category with ID ${categoryId} not found`);
        }
        break;
      }

      case DiscountApplicableTo.PRODUCT: {
        if (!productId) {
          throw new BadRequestException(
            'productId is required when applicableTo is "product"',
          );
        }
        // Verify product exists
        const product = await this.prisma.product.findUnique({
          where: { id: productId },
        });
        if (!product) {
          throw new NotFoundException(`Product with ID ${productId} not found`);
        }
        break;
      }

      case DiscountApplicableTo.CUSTOMER: {
        if (!customerId) {
          throw new BadRequestException(
            'customerId is required when applicableTo is "customer"',
          );
        }
        // Verify customer exists
        const customer = await this.prisma.customer.findUnique({
          where: { id: customerId },
        });
        if (!customer) {
          throw new NotFoundException(`Customer with ID ${customerId} not found`);
        }
        break;
      }

      case DiscountApplicableTo.ALL:
        // No additional validation needed
        break;
    }
  }
}
