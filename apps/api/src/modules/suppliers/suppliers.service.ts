import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import {
  CreateSupplierDto,
  UpdateSupplierDto,
  SupplierResponseDto,
  SupplierContactDto,
  SupplierDocumentDto,
  SupplierPerformanceDto,
  SupplierProductDto,
} from './dto';

@Injectable()
export class SuppliersService {
  constructor(private prisma: PrismaService) {}

  /**
   * List all suppliers with optional filters
   */
  async findAll(query?: {
    search?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ data: SupplierResponseDto[]; total: number; page: number; limit: number }> {
    const { search, isActive, page = 1, limit = 20 } = query || {};

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { contactName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const [suppliers, total] = await Promise.all([
      this.prisma.supplier.findMany({
        where,
        include: {
          purchaseOrders: {
            select: {
              id: true,
              poNumber: true,
              status: true,
              totalAmount: true,
              orderDate: true,
            },
            orderBy: { createdAt: 'desc' },
            take: 5,
          },
          _count: {
            select: { purchaseOrders: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.supplier.count({ where }),
    ]);

    return {
      data: suppliers.map(this.mapSupplierResponse),
      total,
      page,
      limit,
    };
  }

  /**
   * Get supplier by ID
   */
  async findOne(id: string): Promise<SupplierResponseDto> {
    const supplier = await this.prisma.supplier.findUnique({
      where: { id },
      include: {
        SupplierContact: true,
        SupplierDocument: true,
        SupplierPerformance: {
          orderBy: { periodEnd: 'desc' },
          take: 12,
        },
        SupplierProduct: {
          include: {
            product: {
              include: {
                category: true,
                brand: true,
              },
            },
          },
        },
        purchaseOrders: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    });

    if (!supplier) {
      throw new NotFoundException(`Supplier ${id} not found`);
    }

    return this.mapSupplierResponse(supplier);
  }

  /**
   * Create new supplier
   */
  async create(dto: CreateSupplierDto): Promise<SupplierResponseDto> {
    // Check for duplicate code
    const existing = await this.prisma.supplier.findUnique({
      where: { code: dto.code },
    });

    if (existing) {
      throw new BadRequestException('Supplier code already exists');
    }

    const supplier = await this.prisma.supplier.create({
      data: {
        name: dto.name,
        code: dto.code,
        contactName: dto.contactName,
        email: dto.email,
        phone: dto.phone,
        address: dto.address,
        city: dto.city,
        country: dto.country,
        taxId: dto.taxId,
        paymentTerms: dto.paymentTerms,
        isActive: dto.isActive ?? true,
      },
    });

    return this.mapSupplierResponse(supplier);
  }

  /**
   * Update supplier
   */
  async update(id: string, dto: UpdateSupplierDto): Promise<SupplierResponseDto> {
    const supplier = await this.prisma.supplier.update({
      where: { id },
      data: {
        name: dto.name,
        code: dto.code,
        contactName: dto.contactName,
        email: dto.email,
        phone: dto.phone,
        address: dto.address,
        city: dto.city,
        country: dto.country,
        taxId: dto.taxId,
        paymentTerms: dto.paymentTerms,
        isActive: dto.isActive,
      },
    });

    return this.mapSupplierResponse(supplier);
  }

  /**
   * Deactivate supplier (soft delete)
   */
  async deactivate(id: string): Promise<SupplierResponseDto> {
    const supplier = await this.prisma.supplier.update({
      where: { id },
      data: { isActive: false },
    });

    return this.mapSupplierResponse(supplier);
  }

  // ============================================
  // SUPPLIER CONTACTS
  // ============================================

  async getContacts(supplierId: string): Promise<any[]> {
    await this.ensureSupplierExists(supplierId);

    const contacts = await this.prisma.supplierContact.findMany({
      where: { supplierId },
      orderBy: { isPrimary: 'desc' },
    });

    return contacts;
  }

  async addContact(supplierId: string, dto: SupplierContactDto): Promise<any> {
    await this.ensureSupplierExists(supplierId);

    // If primary, unset other primaries
    if (dto.isPrimary) {
      await this.prisma.supplierContact.updateMany({
        where: { supplierId, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    const contact = await this.prisma.supplierContact.create({
      data: {
        supplierId,
        name: dto.name,
        position: dto.position,
        email: dto.email,
        phone: dto.phone,
        isPrimary: dto.isPrimary ?? false,
        notes: dto.notes,
      },
    });

    return contact;
  }

  // ============================================
  // SUPPLIER DOCUMENTS
  // ============================================

  async getDocuments(supplierId: string): Promise<any[]> {
    await this.ensureSupplierExists(supplierId);

    const documents = await this.prisma.supplierDocument.findMany({
      where: { supplierId },
      orderBy: { createdAt: 'desc' },
    });

    return documents;
  }

  async addDocument(supplierId: string, dto: SupplierDocumentDto): Promise<any> {
    await this.ensureSupplierExists(supplierId);

    const document = await this.prisma.supplierDocument.create({
      data: {
        supplierId,
        type: dto.type,
        name: dto.name,
        url: dto.url,
        validFrom: dto.validFrom,
        validUntil: dto.validUntil,
        uploadedBy: dto.uploadedBy,
      },
    });

    return document;
  }

  // ============================================
  // SUPPLIER PERFORMANCE
  // ============================================

  async getPerformance(supplierId: string, period?: string): Promise<any> {
    await this.ensureSupplierExists(supplierId);

    const where: any = { supplierId };
    if (period) {
      where.period = period;
    }

    const performance = await this.prisma.supplierPerformance.findMany({
      where,
      orderBy: { periodEnd: 'desc' },
    });

    return performance;
  }

  async calculatePerformance(supplierId: string, period: string): Promise<any> {
    await this.ensureSupplierExists(supplierId);

    const [periodStart, periodEnd] = this.parsePeriod(period);

    const purchaseOrders = await this.prisma.purchaseOrder.findMany({
      where: {
        supplierId,
        orderDate: {
          gte: periodStart,
          lte: periodEnd,
        },
      },
      include: {
        items: true,
      },
    });

    const totalPOs = purchaseOrders.length;
    const onTimeDeliveries = purchaseOrders.filter(
      (po) => po.receivedDate && po.expectedDate && po.receivedDate <= po.expectedDate,
    ).length;
    const lateDeliveries = purchaseOrders.filter(
      (po) => po.receivedDate && po.expectedDate && po.receivedDate > po.expectedDate,
    ).length;

    // Calculate defective items (would need RMA data integration)
    const defectiveItems = 0;
    const totalItems = purchaseOrders.reduce((sum, po) => sum + po.items.reduce((s, i) => s + i.quantity, 0), 0);

    // Calculate score (0-100)
    const onTimeRate = totalPOs > 0 ? onTimeDeliveries / totalPOs : 0;
    const defectRate = totalItems > 0 ? defectiveItems / totalItems : 0;
    const score = Math.round((onTimeRate * 70 + (1 - defectRate) * 30) * 100) / 100;

    const performance = await this.prisma.supplierPerformance.create({
      data: {
        supplierId,
        period,
        periodStart,
        periodEnd,
        totalPOs,
        onTimeDeliveries,
        lateDeliveries,
        defectiveItems,
        totalItems,
        score,
      },
    });

    return performance;
  }

  // ============================================
  // SUPPLIER PRODUCTS
  // ============================================

  async getProducts(supplierId: string): Promise<any[]> {
    await this.ensureSupplierExists(supplierId);

    const products = await this.prisma.supplierProduct.findMany({
      where: { supplierId },
      include: {
        product: {
          include: {
            category: true,
            brand: true,
          },
        },
      },
      orderBy: { isPreferred: 'desc' },
    });

    return products;
  }

  async addProduct(supplierId: string, dto: SupplierProductDto): Promise<any> {
    await this.ensureSupplierExists(supplierId);

    // Verify product exists
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
    });

    if (!product) {
      throw new NotFoundException(`Product ${dto.productId} not found`);
    }

    const supplierProduct = await this.prisma.supplierProduct.create({
      data: {
        supplierId,
        productId: dto.productId,
        supplierSku: dto.supplierSku,
        costPrice: dto.costPrice,
        leadTimeDays: dto.leadTimeDays ?? 7,
        minOrderQty: dto.minOrderQty ?? 1,
        isPreferred: dto.isPreferred ?? false,
      },
      include: {
        product: {
          include: {
            category: true,
            brand: true,
          },
        },
      },
    });

    return supplierProduct;
  }

  // ============================================
  // REPORTS
  // ============================================

  async getPerformanceReport(): Promise<any> {
    const suppliers = await this.prisma.supplier.findMany({
      where: { isActive: true },
      include: {
        SupplierPerformance: {
          orderBy: { periodEnd: 'desc' },
          take: 1,
        },
        purchaseOrders: {
          select: {
            id: true,
            status: true,
            totalAmount: true,
          },
        },
      },
    });

    return suppliers.map((s) => ({
      id: s.id,
      name: s.name,
      code: s.code,
      performanceScore: s.SupplierPerformance[0]?.score || 0,
      totalPOs: s.purchaseOrders.length,
      totalValue: s.purchaseOrders.reduce((sum: number, po: any) => sum + po.totalAmount.toNumber(), 0),
    }));
  }

  // ============================================
  // HELPERS
  // ============================================

  private mapSupplierResponse(supplier: any): SupplierResponseDto {
    return {
      id: supplier.id,
      name: supplier.name,
      code: supplier.code,
      contactName: supplier.contactName,
      email: supplier.email,
      phone: supplier.phone,
      address: supplier.address,
      city: supplier.city,
      country: supplier.country,
      taxId: supplier.taxId,
      paymentTerms: supplier.paymentTerms,
      isActive: supplier.isActive,
      createdAt: supplier.createdAt,
      updatedAt: supplier.updatedAt,
      contacts: supplier.SupplierContact || [],
      documents: supplier.SupplierDocument || [],
      performance: supplier.SupplierPerformance || [],
      products: supplier.SupplierProduct || [],
      recentPurchaseOrders: supplier.purchaseOrders || [],
      totalPurchaseOrders: supplier._count?.purchaseOrders || 0,
    };
  }

  private async ensureSupplierExists(id: string): Promise<void> {
    const supplier = await this.prisma.supplier.findUnique({ where: { id } });
    if (!supplier) {
      throw new NotFoundException(`Supplier ${id} not found`);
    }
  }

  private parsePeriod(period: string): [Date, Date] {
    const now = new Date();
    let periodStart: Date;
    let periodEnd: Date;

    switch (period) {
      case 'monthly':
        periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
        periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        break;
      case 'quarterly':
        const quarter = Math.floor(now.getMonth() / 3);
        periodStart = new Date(now.getFullYear(), quarter * 3, 1);
        periodEnd = new Date(now.getFullYear(), (quarter + 1) * 3, 0);
        break;
      case 'yearly':
        periodStart = new Date(now.getFullYear(), 0, 1);
        periodEnd = new Date(now.getFullYear(), 11, 31);
        break;
      default:
        periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
        periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    }

    return [periodStart, periodEnd];
  }
}
