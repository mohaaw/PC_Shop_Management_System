import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import {
  CreatePurchaseOrderDto,
  UpdatePurchaseOrderDto,
  ApprovePurchaseOrderDto,
  ReceivePurchaseOrderDto,
  PurchaseOrderResponseDto,
  PurchaseOrderItemResponseDto,
} from './dto';

@Injectable()
export class PurchaseOrdersService {
  constructor(private prisma: PrismaService) {}

  /**
   * Generate unique PO number
   */
  private generatePONumber(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `PO-${year}${month}-${random}`;
  }

  /**
   * List all purchase orders with optional filters
   */
  async findAll(query?: {
    search?: string;
    status?: string;
    supplierId?: string;
    locationId?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: PurchaseOrderResponseDto[]; total: number; page: number; limit: number }> {
    const { search, status, supplierId, locationId, page = 1, limit = 20 } = query || {};

    const where: any = {};

    if (search) {
      where.OR = [
        { poNumber: { contains: search, mode: 'insensitive' } },
        { supplier: { name: { contains: search, mode: 'insensitive' } } },
        { notes: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status) {
      where.status = status;
    }

    if (supplierId) {
      where.supplierId = supplierId;
    }

    if (locationId) {
      where.locationId = locationId;
    }

    const [purchaseOrders, total] = await Promise.all([
      this.prisma.purchaseOrder.findMany({
        where,
        include: {
          supplier: {
            select: {
              id: true,
              name: true,
              code: true,
              email: true,
              phone: true,
            },
          },
          location: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  sku: true,
                  barcode: true,
                },
              },
            },
          },
          _count: {
            select: { items: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.purchaseOrder.count({ where }),
    ]);

    return {
      data: purchaseOrders.map(this.mapPurchaseOrderResponse),
      total,
      page,
      limit,
    };
  }

  /**
   * Get purchase order by ID
   */
  async findOne(id: string): Promise<PurchaseOrderResponseDto> {
    const purchaseOrder = await this.prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        supplier: true,
        location: true,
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
      },
    });

    if (!purchaseOrder) {
      throw new NotFoundException(`Purchase Order ${id} not found`);
    }

    return this.mapPurchaseOrderResponse(purchaseOrder);
  }

  /**
   * Get purchase order by PO number
   */
  async findByPONumber(poNumber: string): Promise<PurchaseOrderResponseDto> {
    const purchaseOrder = await this.prisma.purchaseOrder.findUnique({
      where: { poNumber },
      include: {
        supplier: true,
        location: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!purchaseOrder) {
      throw new NotFoundException(`Purchase Order ${poNumber} not found`);
    }

    return this.mapPurchaseOrderResponse(purchaseOrder);
  }

  /**
   * Create new purchase order
   */
  async create(dto: CreatePurchaseOrderDto): Promise<PurchaseOrderResponseDto> {
    // Verify supplier exists
    const supplier = await this.prisma.supplier.findUnique({
      where: { id: dto.supplierId },
    });

    if (!supplier) {
      throw new NotFoundException(`Supplier ${dto.supplierId} not found`);
    }

    // Verify location exists
    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });

    if (!location) {
      throw new NotFoundException(`Location ${dto.locationId} not found`);
    }

    // Verify all products exist and calculate totals
    let subtotal = 0;
    let taxAmount = 0;

    for (const item of dto.items) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        throw new NotFoundException(`Product ${item.productId} not found`);
      }

      const itemTotal = item.unitCost * item.quantity;
      const itemTax = itemTotal * (item.taxRate || 0);
      subtotal += itemTotal;
      taxAmount += itemTax;
    }

    const totalAmount = subtotal + taxAmount;

    // Create purchase order with items
    const purchaseOrder = await this.prisma.purchaseOrder.create({
      data: {
        poNumber: this.generatePONumber(),
        supplierId: dto.supplierId,
        locationId: dto.locationId,
        status: 'draft',
        expectedDate: dto.expectedDate ? new Date(dto.expectedDate) : null,
        notes: dto.notes,
        subtotal,
        taxAmount,
        totalAmount,
        items: {
          create: dto.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            receivedQty: 0,
            unitCost: item.unitCost,
            taxRate: item.taxRate || 0,
            totalAmount: item.unitCost * item.quantity * (1 + (item.taxRate || 0)),
          })),
        },
      },
      include: {
        supplier: true,
        location: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    return this.mapPurchaseOrderResponse(purchaseOrder);
  }

  /**
   * Update purchase order
   */
  async update(id: string, dto: UpdatePurchaseOrderDto): Promise<PurchaseOrderResponseDto> {
    const existing = await this.prisma.purchaseOrder.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!existing) {
      throw new NotFoundException(`Purchase Order ${id} not found`);
    }

    // Can only update draft or pending POs
    if (existing.status === 'received' || existing.status === 'cancelled') {
      throw new BadRequestException(`Cannot update ${existing.status} purchase order`);
    }

    // Verify supplier if changed
    if (dto.supplierId) {
      const supplier = await this.prisma.supplier.findUnique({
        where: { id: dto.supplierId },
      });
      if (!supplier) {
        throw new NotFoundException(`Supplier ${dto.supplierId} not found`);
      }
    }

    // Verify location if changed
    if (dto.locationId) {
      const location = await this.prisma.location.findUnique({
        where: { id: dto.locationId },
      });
      if (!location) {
        throw new NotFoundException(`Location ${dto.locationId} not found`);
      }
    }

    // Calculate new totals if items changed
    let subtotal = existing.subtotal.toNumber();
    let taxAmount = existing.taxAmount.toNumber();

    if (dto.items && dto.items.length > 0) {
      subtotal = 0;
      taxAmount = 0;

      for (const item of dto.items) {
        const itemTotal = item.unitCost * item.quantity;
        const itemTax = itemTotal * (item.taxRate || 0);
        subtotal += itemTotal;
        taxAmount += itemTax;
      }
    }

    const totalAmount = subtotal + taxAmount;

    const purchaseOrder = await this.prisma.purchaseOrder.update({
      where: { id },
      data: {
        supplierId: dto.supplierId,
        locationId: dto.locationId,
        status: dto.status,
        expectedDate: dto.expectedDate ? new Date(dto.expectedDate) : undefined,
        notes: dto.notes,
        subtotal,
        taxAmount,
        totalAmount,
      },
      include: {
        supplier: true,
        location: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    return this.mapPurchaseOrderResponse(purchaseOrder);
  }

  /**
   * Approve purchase order
   */
  async approve(id: string, dto?: ApprovePurchaseOrderDto): Promise<PurchaseOrderResponseDto> {
    const purchaseOrder = await this.prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        supplier: true,
        location: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!purchaseOrder) {
      throw new NotFoundException(`Purchase Order ${id} not found`);
    }

    if (purchaseOrder.status !== 'pending' && purchaseOrder.status !== 'draft') {
      throw new BadRequestException(`Cannot approve ${purchaseOrder.status} purchase order`);
    }

    const updated = await this.prisma.purchaseOrder.update({
      where: { id },
      data: {
        status: 'approved',
      },
    });

    return this.mapPurchaseOrderResponse({ ...purchaseOrder, ...updated });
  }

  /**
   * Submit purchase order for approval (change from draft to pending)
   */
  async submitForApproval(id: string): Promise<PurchaseOrderResponseDto> {
    const purchaseOrder = await this.prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        supplier: true,
        location: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!purchaseOrder) {
      throw new NotFoundException(`Purchase Order ${id} not found`);
    }

    if (purchaseOrder.status !== 'draft') {
      throw new BadRequestException(`Only draft purchase orders can be submitted for approval`);
    }

    if (purchaseOrder.items.length === 0) {
      throw new BadRequestException(`Cannot submit empty purchase order`);
    }

    const updated = await this.prisma.purchaseOrder.update({
      where: { id },
      data: {
        status: 'pending',
      },
    });

    return this.mapPurchaseOrderResponse({ ...purchaseOrder, ...updated });
  }

  /**
   * Receive purchase order - Uses database transaction for data integrity
   */
  async receive(id: string, dto: ReceivePurchaseOrderDto): Promise<PurchaseOrderResponseDto> {
    return this.prisma.$transaction(async (tx) => {
      const purchaseOrder = await tx.purchaseOrder.findUnique({
        where: { id },
        include: {
          supplier: true,
          location: true,
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      if (!purchaseOrder) {
        throw new NotFoundException(`Purchase Order ${id} not found`);
      }

      if (purchaseOrder.status !== 'approved') {
        throw new BadRequestException(`Only approved purchase orders can be received`);
      }

      // Process each received item
      for (const receivedItem of dto.items) {
        const poItem = purchaseOrder.items.find((item) => item.id === receivedItem.purchaseOrderItemId);

        if (!poItem) {
          throw new NotFoundException(`Purchase Order Item ${receivedItem.purchaseOrderItemId} not found`);
        }

        if (receivedItem.quantityReceived > poItem.quantity - poItem.receivedQty) {
          throw new BadRequestException(
            `Cannot receive more than ${poItem.quantity - poItem.receivedQty} items for product ${poItem.product.name}`,
          );
        }

        // Update PO item received quantity
        await tx.purchaseOrderItem.update({
          where: { id: receivedItem.purchaseOrderItemId },
          data: {
            receivedQty: {
              increment: receivedItem.quantityReceived,
            },
          },
        });

        // Update inventory
        const inventory = await tx.inventory.findFirst({
          where: {
            productId: poItem.productId,
            locationId: purchaseOrder.locationId,
          },
        });

        if (inventory) {
          await tx.inventory.update({
            where: { id: inventory.id },
            data: {
              quantity: {
                increment: receivedItem.quantityReceived,
              },
            },
          });
        } else {
          await tx.inventory.create({
            data: {
              productId: poItem.productId,
              locationId: purchaseOrder.locationId,
              quantity: receivedItem.quantityReceived,
              reservedQuantity: 0,
            },
          });
        }

        // Create stock movement record
        await tx.stockMovement.create({
          data: {
            inventoryId: inventory?.id || '',
            type: 'purchase_order_receipt',
            quantity: receivedItem.quantityReceived,
            previousQty: inventory?.quantity || 0,
            newQty: (inventory?.quantity || 0) + receivedItem.quantityReceived,
            referenceType: 'purchase_order',
            referenceId: id,
            notes: `Received ${receivedItem.quantityReceived} units from PO ${purchaseOrder.poNumber}`,
          },
        });
      }

      // Check if all items are fully received
      const updatedPO = await tx.purchaseOrder.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!updatedPO) {
        throw new NotFoundException(`Purchase Order ${id} not found`);
      }

      const allReceived = updatedPO.items.every((item) => item.receivedQty >= item.quantity);

      const updated = await tx.purchaseOrder.update({
        where: { id },
        data: {
          status: allReceived ? 'received' : 'approved',
          receivedDate: allReceived ? new Date() : undefined,
        },
      });

      return this.mapPurchaseOrderResponse({ ...purchaseOrder, ...updated });
    });
  }

  /**
   * Cancel purchase order
   */
  async cancel(id: string): Promise<PurchaseOrderResponseDto> {
    const purchaseOrder = await this.prisma.purchaseOrder.findUnique({
      where: { id },
    });

    if (!purchaseOrder) {
      throw new NotFoundException(`Purchase Order ${id} not found`);
    }

    if (purchaseOrder.status === 'received' || purchaseOrder.status === 'cancelled') {
      throw new BadRequestException(`Cannot cancel ${purchaseOrder.status} purchase order`);
    }

    const updated = await this.prisma.purchaseOrder.update({
      where: { id },
      data: {
        status: 'cancelled',
      },
    });

    return this.mapPurchaseOrderResponse({ ...purchaseOrder, ...updated });
  }

  /**
   * Delete purchase order (only drafts)
   */
  async delete(id: string): Promise<void> {
    const purchaseOrder = await this.prisma.purchaseOrder.findUnique({
      where: { id },
    });

    if (!purchaseOrder) {
      throw new NotFoundException(`Purchase Order ${id} not found`);
    }

    if (purchaseOrder.status !== 'draft') {
      throw new BadRequestException(`Only draft purchase orders can be deleted`);
    }

    await this.prisma.purchaseOrder.delete({
      where: { id },
    });
  }

  /**
   * Get purchase order statistics
   */
  async getStatistics(): Promise<any> {
    const [total, byStatus, pendingValue, approvedValue] = await Promise.all([
      this.prisma.purchaseOrder.count(),
      this.prisma.purchaseOrder.groupBy({
        by: ['status'],
        _count: { id: true },
        _sum: { totalAmount: true },
      }),
      this.prisma.purchaseOrder.aggregate({
        where: { status: 'pending' },
        _sum: { totalAmount: true },
      }),
      this.prisma.purchaseOrder.aggregate({
        where: { status: 'approved' },
        _sum: { totalAmount: true },
      }),
    ]);

    return {
      total,
      byStatus: byStatus.map((s) => ({
        status: s.status,
        count: s._count.id,
        totalValue: s._sum.totalAmount || 0,
      })),
      pendingValue: pendingValue._sum.totalAmount || 0,
      approvedValue: approvedValue._sum.totalAmount || 0,
    };
  }

  /**
   * Get pending purchase orders requiring approval
   */
  async getPendingForApproval(): Promise<PurchaseOrderResponseDto[]> {
    const purchaseOrders = await this.prisma.purchaseOrder.findMany({
      where: { status: 'pending' },
      include: {
        supplier: true,
        location: true,
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return purchaseOrders.map(this.mapPurchaseOrderResponse);
  }

  // ============================================
  // HELPERS
  // ============================================

  private mapPurchaseOrderResponse(po: any): PurchaseOrderResponseDto {
    return {
      id: po.id,
      poNumber: po.poNumber,
      supplierId: po.supplierId,
      supplier: po.supplier,
      locationId: po.locationId,
      location: po.location,
      status: po.status,
      orderDate: po.orderDate,
      expectedDate: po.expectedDate,
      receivedDate: po.receivedDate,
      subtotal: po.subtotal.toNumber(),
      taxAmount: po.taxAmount.toNumber(),
      totalAmount: po.totalAmount.toNumber(),
      notes: po.notes,
      items: po.items?.map((item: any) => this.mapPurchaseOrderItemResponse(item)) || [],
      createdAt: po.createdAt,
      updatedAt: po.updatedAt,
    };
  }

  private mapPurchaseOrderItemResponse(item: any): PurchaseOrderItemResponseDto {
    return {
      id: item.id,
      purchaseOrderId: item.purchaseOrderId,
      productId: item.productId,
      product: item.product,
      quantity: item.quantity,
      receivedQty: item.receivedQty,
      unitCost: item.unitCost.toNumber(),
      taxRate: item.taxRate.toNumber(),
      totalAmount: item.totalAmount.toNumber(),
    };
  }
}
