import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateCustomerDto, UpdateCustomerDto } from './dto';

interface CustomersQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  email?: string;
  phone?: string;
  loyaltyTier?: string;
  isActive?: boolean;
  minLoyaltyPoints?: number;
  maxLoyaltyPoints?: number;
  hasPurchases?: boolean;
  startDate?: Date;
  endDate?: Date;
}

@Injectable()
export class CustomersService {
  constructor(private prisma: PrismaService) {}

  /**
   * Calculate loyalty tier based on points or total purchases
   */
  private calculateLoyaltyTier(loyaltyPoints: number, totalPurchases: number): string {
    // Tier based on points
    if (loyaltyPoints >= 5000) return 'platinum';
    if (loyaltyPoints >= 2000) return 'gold';
    if (loyaltyPoints >= 500) return 'silver';
    return 'bronze';
  }

  /**
   * Get all customers with pagination and filters
   */
  async findAll(params: CustomersQueryParams) {
    const {
      page = 1,
      limit = 20,
      search,
      email,
      phone,
      loyaltyTier,
      isActive,
      minLoyaltyPoints,
      maxLoyaltyPoints,
      hasPurchases,
      startDate,
      endDate,
    } = params;

    const skip = (page - 1) * limit;
    const where: any = {};

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    if (loyaltyTier) {
      where.loyaltyTier = loyaltyTier;
    }

    if (minLoyaltyPoints !== undefined || maxLoyaltyPoints !== undefined) {
      where.loyaltyPoints = {};
      if (minLoyaltyPoints !== undefined) {
        where.loyaltyPoints.gte = minLoyaltyPoints;
      }
      if (maxLoyaltyPoints !== undefined) {
        where.loyaltyPoints.lte = maxLoyaltyPoints;
      }
    }

    if (email) {
      where.email = { contains: email };
    }

    if (phone) {
      where.phone = { contains: phone };
    }

    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    if (hasPurchases !== undefined) {
      if (hasPurchases) {
        where.sales = { some: {} };
      } else {
        where.sales = { none: {} };
      }
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = startDate;
      }
      if (endDate) {
        where.createdAt.lte = endDate;
      }
    }

    const [customers, total] = await Promise.all([
      this.prisma.customer.findMany({
        where,
        skip,
        take: limit,
        include: {
          sales: {
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: {
              location: { select: { name: true } },
              items: {
                take: 3,
                include: {
                  product: { select: { name: true, sku: true } },
                },
              },
            },
          },
          _count: {
            select: {
              sales: true,
              quotes: true,
              serviceRequests: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.customer.count({ where }),
    ]);

    return {
      data: customers,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get customer by ID
   */
  async findOne(id: string) {
    const customer = await this.prisma.customer.findUnique({
      where: { id },
      include: {
        sales: {
          orderBy: { createdAt: 'desc' },
          include: {
            location: { select: { name: true, code: true } },
            employee: {
              select: {
                firstName: true,
                lastName: true,
                employeeCode: true,
              },
            },
            items: {
              include: {
                product: {
                  select: { name: true, sku: true, categoryId: true },
                },
              },
            },
            payments: true,
          },
        },
        quotes: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        serviceRequests: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            serviceRecords: {
              orderBy: { createdAt: 'desc' },
              take: 5,
            },
          },
        },
        serialNumbers: {
          include: {
            product: { select: { name: true, sku: true } },
          },
        },
        discounts: {
          where: { isActive: true },
        },
      },
    });

    if (!customer) {
      throw new NotFoundException(`Customer ${id} not found`);
    }

    return customer;
  }

  /**
   * Get customer purchase history
   */
  async getPurchaseHistory(customerId: string, page: number = 1, limit: number = 20) {
    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
    });

    if (!customer) {
      throw new NotFoundException(`Customer ${customerId} not found`);
    }

    const skip = (page - 1) * limit;

    const [sales, total] = await Promise.all([
      this.prisma.sale.findMany({
        where: { customerId },
        skip,
        take: limit,
        include: {
          location: { select: { name: true, code: true } },
          employee: {
            select: {
              firstName: true,
              lastName: true,
              employeeCode: true,
            },
          },
          items: {
            include: {
              product: {
                select: { name: true, sku: true, categoryId: true, brandId: true },
              },
            },
          },
          payments: true,
          returns: {
            include: {
              items: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.sale.count({ where: { customerId } }),
    ]);

    const totalSpent = sales.reduce(
      (sum: number, sale: any) => sum + sale.totalAmount.toNumber(),
      0,
    );

    return {
      customer: {
        id: customer.id,
        name: `${customer.firstName} ${customer.lastName}`,
        email: customer.email,
        phone: customer.phone,
        loyaltyPoints: customer.loyaltyPoints,
        loyaltyTier: customer.loyaltyTier,
      },
      purchases: sales,
      summary: {
        totalPurchases: total,
        totalSpent,
        averageOrderValue: total > 0 ? totalSpent / total : 0,
      },
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get customer statistics
   */
  async getStatistics(customerId: string) {
    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
    });

    if (!customer) {
      throw new NotFoundException(`Customer ${customerId} not found`);
    }

    const [
      totalSales,
      totalRevenue,
      firstPurchase,
      lastPurchase,
      favoriteCategory,
      salesByMonth,
    ] = await Promise.all([
      this.prisma.sale.count({ where: { customerId } }),
      this.prisma.sale.aggregate({
        where: { customerId },
        _sum: { totalAmount: true },
      }),
      this.prisma.sale.findFirst({
        where: { customerId },
        orderBy: { createdAt: 'asc' },
        select: { createdAt: true },
      }),
      this.prisma.sale.findFirst({
        where: { customerId },
        orderBy: { createdAt: 'desc' },
        select: { createdAt: true },
      }),
      this.prisma.saleItem.groupBy({
        by: ['productId'],
        where: { sale: { customerId } },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 1,
      }),
      this.prisma.sale.groupBy({
        by: ['createdAt'],
        where: {
          customerId,
          createdAt: {
            gte: new Date(new Date().setMonth(new Date().getMonth() - 12)),
          },
        },
        _sum: { totalAmount: true },
        _count: { id: true },
      }),
    ]);

    let favoriteProductName = 'N/A';
    if (favoriteCategory && favoriteCategory.length > 0) {
      const product = await this.prisma.product.findUnique({
        where: { id: favoriteCategory[0].productId },
        select: { name: true },
      });
      favoriteProductName = product?.name || 'N/A';
    }

    return {
      customerId,
      totalSales: totalSales || 0,
      totalRevenue: totalRevenue._sum.totalAmount?.toNumber() || 0,
      averageOrderValue:
        totalSales > 0
          ? (totalRevenue._sum.totalAmount?.toNumber() || 0) / totalSales
          : 0,
      firstPurchaseAt: firstPurchase?.createdAt,
      lastPurchaseAt: lastPurchase?.createdAt,
      favoriteProduct: favoriteProductName,
      loyaltyPoints: customer.loyaltyPoints,
      loyaltyTier: customer.loyaltyTier,
      salesByMonth: salesByMonth.map((month: any) => ({
        date: month.createdAt,
        revenue: month._sum.totalAmount?.toNumber() || 0,
        transactions: month._count.id,
      })),
    };
  }

  /**
   * Create a new customer
   */
  async create(data: CreateCustomerDto) {
    // Check for duplicate email
    if (data.email) {
      const existing = await this.prisma.customer.findFirst({
        where: { email: data.email },
      });

      if (existing) {
        throw new ConflictException(`Customer with email ${data.email} already exists`);
      }
    }

    // Check for duplicate phone
    if (data.phone) {
      const existing = await this.prisma.customer.findFirst({
        where: { phone: data.phone },
      });

      if (existing) {
        throw new ConflictException(`Customer with phone ${data.phone} already exists`);
      }
    }

    return this.prisma.customer.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        address: data.address,
        city: data.city,
        country: data.country,
        postalCode: data.postalCode,
        notes: data.notes,
        loyaltyPoints: 0,
        loyaltyTier: 'bronze',
        totalPurchases: 0,
      },
    });
  }

  /**
   * Update a customer
   */
  async update(id: string, data: UpdateCustomerDto) {
    const customer = await this.prisma.customer.findUnique({
      where: { id },
    });

    if (!customer) {
      throw new NotFoundException(`Customer ${id} not found`);
    }

    // Check for duplicate email if changing
    if (data.email && data.email !== customer.email) {
      const existing = await this.prisma.customer.findFirst({
        where: { email: data.email, id: { not: id } },
      });

      if (existing) {
        throw new ConflictException(`Customer with email ${data.email} already exists`);
      }
    }

    // Check for duplicate phone if changing
    if (data.phone && data.phone !== customer.phone) {
      const existing = await this.prisma.customer.findFirst({
        where: { phone: data.phone, id: { not: id } },
      });

      if (existing) {
        throw new ConflictException(`Customer with phone ${data.phone} already exists`);
      }
    }

    return this.prisma.customer.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete a customer (soft delete by setting isActive to false)
   */
  async delete(id: string) {
    const customer = await this.prisma.customer.findUnique({
      where: { id },
    });

    if (!customer) {
      throw new NotFoundException(`Customer ${id} not found`);
    }

    // Check if customer has sales
    const salesCount = await this.prisma.sale.count({
      where: { customerId: id },
    });

    if (salesCount > 0) {
      // Soft delete instead of hard delete
      return this.prisma.customer.update({
        where: { id },
        data: { isActive: false },
      });
    }

    return this.prisma.customer.delete({
      where: { id },
    });
  }

  /**
   * Add loyalty points to a customer
   */
  async addLoyaltyPoints(customerId: string, points: number, reason?: string) {
    if (points <= 0) {
      throw new BadRequestException('Points must be positive');
    }

    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
    });

    if (!customer) {
      throw new NotFoundException(`Customer ${customerId} not found`);
    }

    const newPoints = customer.loyaltyPoints + points;
    const newTier = this.calculateLoyaltyTier(newPoints, customer.totalPurchases.toNumber());

    return this.prisma.customer.update({
      where: { id: customerId },
      data: {
        loyaltyPoints: newPoints,
        loyaltyTier: newTier,
      },
    });
  }

  /**
   * Deduct loyalty points from a customer
   */
  async deductLoyaltyPoints(customerId: string, points: number, reason?: string) {
    if (points <= 0) {
      throw new BadRequestException('Points must be positive');
    }

    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
    });

    if (!customer) {
      throw new NotFoundException(`Customer ${customerId} not found`);
    }

    if (customer.loyaltyPoints < points) {
      throw new BadRequestException(
        `Customer has only ${customer.loyaltyPoints} points, cannot deduct ${points}`,
      );
    }

    const newPoints = customer.loyaltyPoints - points;
    const newTier = this.calculateLoyaltyTier(newPoints, customer.totalPurchases.toNumber());

    return this.prisma.customer.update({
      where: { id: customerId },
      data: {
        loyaltyPoints: newPoints,
        loyaltyTier: newTier,
      },
    });
  }

  /**
   * Redeem loyalty points
   */
  async redeemLoyaltyPoints(customerId: string, points: number, saleId?: string) {
    if (points <= 0) {
      throw new BadRequestException('Points must be positive');
    }

    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
    });

    if (!customer) {
      throw new NotFoundException(`Customer ${customerId} not found`);
    }

    if (customer.loyaltyPoints < points) {
      throw new BadRequestException(
        `Customer has only ${customer.loyaltyPoints} points, cannot redeem ${points}`,
      );
    }

    const newPoints = customer.loyaltyPoints - points;
    const newTier = this.calculateLoyaltyTier(newPoints, customer.totalPurchases.toNumber());

    return this.prisma.customer.update({
      where: { id: customerId },
      data: {
        loyaltyPoints: newPoints,
        loyaltyTier: newTier,
      },
    });
  }

  /**
   * Update customer loyalty after a purchase
   */
  async updateLoyaltyAfterPurchase(customerId: string, purchaseAmount: number) {
    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
    });

    if (!customer) {
      throw new NotFoundException(`Customer ${customerId} not found`);
    }

    // Calculate points earned (1 point per $10 spent)
    const pointsEarned = Math.floor(purchaseAmount / 10);
    const newPoints = customer.loyaltyPoints + pointsEarned;
    const newTotalPurchases = customer.totalPurchases.toNumber() + purchaseAmount;
    const newTier = this.calculateLoyaltyTier(newPoints, newTotalPurchases);

    return this.prisma.customer.update({
      where: { id: customerId },
      data: {
        loyaltyPoints: newPoints,
        totalPurchases: newTotalPurchases,
        loyaltyTier: newTier,
        lastPurchaseAt: new Date(),
      },
    });
  }

  /**
   * Get customers by loyalty tier
   */
  async getByLoyaltyTier(tier: string, page: number = 1, limit: number = 20) {
    const validTiers = ['bronze', 'silver', 'gold', 'platinum'];
    if (!validTiers.includes(tier.toLowerCase())) {
      throw new BadRequestException(
        `Invalid tier. Valid tiers are: ${validTiers.join(', ')}`,
      );
    }

    return this.findAll({
      page,
      limit,
      loyaltyTier: tier.toLowerCase(),
    });
  }

  /**
   * Search customers
   */
  async search(query: string, limit: number = 10) {
    const customers = await this.prisma.customer.findMany({
      where: {
        isActive: true,
        OR: [
          { firstName: { contains: query } },
          { lastName: { contains: query } },
          { email: { contains: query } },
          { phone: { contains: query } },
        ],
      },
      take: limit,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        loyaltyPoints: true,
        loyaltyTier: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return customers.map((c) => ({
      id: c.id,
      name: `${c.firstName} ${c.lastName}`,
      email: c.email,
      phone: c.phone,
      loyaltyPoints: c.loyaltyPoints,
      loyaltyTier: c.loyaltyTier,
    }));
  }

  /**
   * Get top customers by purchases
   */
  async getTopCustomers(limit: number = 10) {
    const customers = await this.prisma.customer.findMany({
      where: { isActive: true },
      orderBy: { totalPurchases: 'desc' },
      take: limit,
      include: {
        _count: {
          select: {
            sales: true,
          },
        },
      },
    });

    return customers.map((c) => ({
      id: c.id,
      name: `${c.firstName} ${c.lastName}`,
      email: c.email,
      phone: c.phone,
      loyaltyPoints: c.loyaltyPoints,
      loyaltyTier: c.loyaltyTier,
      totalPurchases: c.totalPurchases.toNumber(),
      purchaseCount: c._count.sales,
    }));
  }
}
