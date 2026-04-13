import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

type SaleStatus = 'pending' | 'completed' | 'cancelled' | 'refunded';
type PaymentStatus = 'pending' | 'paid' | 'partial' | 'refunded';

interface SalesQueryParams {
  page?: number;
  limit?: number;
  status?: SaleStatus;
  paymentStatus?: PaymentStatus;
  locationId?: string;
  customerId?: string;
  employeeId?: string;
  startDate?: Date;
  endDate?: Date;
  search?: string;
}

@Injectable()
export class SalesService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get all sales with pagination and filters
   */
  async findAll(params: SalesQueryParams) {
    const {
      page = 1,
      limit = 20,
      status,
      paymentStatus,
      locationId,
      customerId,
      employeeId,
      startDate,
      endDate,
      search,
    } = params;

    const skip = (page - 1) * limit;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (paymentStatus) {
      where.paymentStatus = paymentStatus;
    }

    if (locationId) {
      where.locationId = locationId;
    }

    if (customerId) {
      where.customerId = customerId;
    }

    if (employeeId) {
      where.employeeId = employeeId;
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

    if (search) {
      where.OR = [
        { invoiceNumber: { contains: search, mode: 'insensitive' } },
        { customer: { firstName: { contains: search, mode: 'insensitive' } } },
        { customer: { lastName: { contains: search, mode: 'insensitive' } } },
        { employee: { firstName: { contains: search, mode: 'insensitive' } } },
        { employee: { lastName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [sales, total] = await Promise.all([
      this.prisma.sale.findMany({
        where,
        skip,
        take: limit,
        include: {
          location: true,
          customer: true,
          employee: {
            include: {
              user: {
                select: {
                  email: true,
                  role: true,
                },
              },
            },
          },
          items: {
            include: {
              product: true,
            },
          },
          payments: true,
          _count: {
            select: {
              returns: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.sale.count({ where }),
    ]);

    return {
      data: sales,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get sale by ID
   */
  async findOne(id: string) {
    const sale = await this.prisma.sale.findUnique({
      where: { id },
      include: {
        location: true,
        customer: true,
        employee: {
          include: {
            user: {
              select: {
                email: true,
                role: true,
              },
            },
          },
        },
        items: {
          include: {
            product: {
              include: {
                category: true,
                brand: true,
              },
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
    });

    if (!sale) {
      throw new NotFoundException(`Sale ${id} not found`);
    }

    return sale;
  }

  /**
   * Get sale by invoice number
   */
  async findByInvoiceNumber(invoiceNumber: string) {
    const sale = await this.prisma.sale.findUnique({
      where: { invoiceNumber },
      include: {
        location: true,
        customer: true,
        employee: true,
        items: {
          include: {
            product: true,
          },
        },
        payments: true,
        returns: {
          include: {
            items: true,
          },
        },
      },
    });

    if (!sale) {
      throw new NotFoundException(`Sale with invoice ${invoiceNumber} not found`);
    }

    return sale;
  }

  /**
   * Get sales for today
   */
  async getTodaySales(locationId?: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const where: any = {
      createdAt: {
        gte: today,
        lt: tomorrow,
      },
    };

    if (locationId) {
      where.locationId = locationId;
    }

    const sales = await this.prisma.sale.findMany({
      where,
      include: {
        employee: true,
        customer: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const totalRevenue = sales.reduce((sum: number, sale: any) => sum + sale.totalAmount.toNumber(), 0);
    const totalTransactions = sales.length;
    const averageTransaction = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

    return {
      sales,
      summary: {
        totalRevenue,
        totalTransactions,
        averageTransaction,
      },
    };
  }

  /**
   * Get sales statistics
   */
  async getStatistics(startDate: Date, endDate: Date, locationId?: string) {
    const where: any = {
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
      status: {
        not: 'cancelled',
      },
    };

    if (locationId) {
      where.locationId = locationId;
    }

    const [totalSales, totalRevenue, totalItems, salesByDay, topProducts] = await Promise.all([
      this.prisma.sale.count({ where }),
      this.prisma.sale.aggregate({
        where,
        _sum: {
          totalAmount: true,
        },
      }),
      this.prisma.saleItem.aggregate({
        where: {
          sale: where,
        },
        _sum: {
          quantity: true,
        },
      }),
      this.prisma.sale.groupBy({
        by: ['createdAt'],
        where,
        _sum: {
          totalAmount: true,
        },
        _count: {
          id: true,
        },
      }),
      this.prisma.saleItem.groupBy({
        by: ['productId'],
        where: {
          sale: where,
        },
        _sum: {
          quantity: true,
          totalAmount: true,
        },
        orderBy: {
          _sum: {
            quantity: 'desc',
          },
        },
        take: 10,
      }),
    ]);

    return {
      totalSales,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      totalItems: totalItems._sum.quantity || 0,
      salesByDay: salesByDay.map((day: any) => ({
        date: day.createdAt,
        revenue: day._sum.totalAmount || 0,
        transactions: day._count.id,
      })),
      topProducts: await Promise.all(
        topProducts.map(async (item: any) => {
          const product = await this.prisma.product.findUnique({
            where: { id: item.productId },
            select: { name: true, sku: true },
          });
          return {
            productId: item.productId,
            name: product?.name || 'Unknown',
            sku: product?.sku || 'N/A',
            quantitySold: item._sum.quantity?.toNumber() || 0,
            revenue: item._sum.totalAmount?.toNumber() || 0,
          };
        }),
      ),
    };
  }

  /**
   * Cancel a sale
   */
  async cancelSale(id: string, reason?: string) {
    const sale = await this.findOne(id);

    if (sale.status === 'completed' && sale.paymentStatus === 'paid') {
      throw new BadRequestException('Cannot cancel a completed and paid sale. Process a return instead.');
    }

    if (sale.status === 'cancelled') {
      throw new BadRequestException('Sale is already cancelled');
    }

    // Restore inventory
    for (const item of sale.items) {
      await this.prisma.inventory.updateMany({
        where: {
          productId: item.productId,
          locationId: sale.locationId,
        },
        data: {
          quantity: {
            increment: item.quantity,
          },
        },
      });
    }

    return this.prisma.sale.update({
      where: { id },
      data: {
        status: 'cancelled',
        notes: reason ? `${sale.notes || ''}\nCancellation reason: ${reason}` : sale.notes,
      },
    });
  }

  /**
   * Update sale payment status
   */
  async updatePaymentStatus(id: string, paymentStatus: PaymentStatus) {
    const sale = await this.findOne(id);

    return this.prisma.sale.update({
      where: { id },
      data: { paymentStatus },
    });
  }

  /**
   * Add payment to sale
   */
  async addPayment(id: string, amount: number, method: string, reference?: string) {
    const sale = await this.findOne(id);

    const currentPaid = sale.paidAmount.toNumber();
    const newTotal = currentPaid + amount;

    if (newTotal > sale.totalAmount.toNumber()) {
      throw new BadRequestException('Payment amount exceeds sale total');
    }

    await this.prisma.payment.create({
      data: {
        saleId: id,
        amount,
        method: method as any,
        reference,
      },
    });

    const paymentStatus: PaymentStatus = newTotal >= sale.totalAmount.toNumber() ? 'paid' : 'partial';

    return this.prisma.sale.update({
      where: { id },
      data: {
        paidAmount: newTotal,
        paymentStatus,
      },
    });
  }

  /**
   * Get sale returns
   */
  async getSaleReturns(saleId: string) {
    const returns = await this.prisma.saleReturn.findMany({
      where: { saleId },
      include: {
        items: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return returns;
  }

  /**
   * Generate invoice PDF data
   */
  async generateInvoiceData(id: string) {
    const sale = await this.findOne(id);

    return {
      invoiceNumber: sale.invoiceNumber,
      date: sale.createdAt,
      location: sale.location,
      customer: sale.customer,
      employee: sale.employee,
      items: sale.items.map((item: any) => ({
        name: item.product.name,
        sku: item.product.sku,
        quantity: item.quantity,
        unitPrice: item.unitPrice.toNumber(),
        discount: item.discountAmount.toNumber(),
        tax: item.taxAmount.toNumber(),
        total: item.totalAmount.toNumber(),
      })),
      subtotal: sale.subtotal.toNumber(),
      discount: sale.discountAmount.toNumber(),
      tax: sale.taxAmount.toNumber(),
      total: sale.totalAmount.toNumber(),
      paid: sale.paidAmount.toNumber(),
      change: sale.changeAmount.toNumber(),
      paymentMethod: sale.paymentMethod,
      notes: sale.notes,
    };
  }

  /**
   * Get recent sales for dashboard
   */
  async getRecentSales(limit: number = 10, locationId?: string) {
    const where: any = {};
    if (locationId) {
      where.locationId = locationId;
    }

    return this.prisma.sale.findMany({
      where,
      take: limit,
      include: {
        customer: true,
        employee: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
