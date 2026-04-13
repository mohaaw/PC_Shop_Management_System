import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CreateInventoryDto } from './dto/create-inventory.dto';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { StockAdjustmentDto, StockMovementType } from './dto/stock-adjustment.dto';
import { InventoryQueryDto, StockStatus } from './dto/inventory-query.dto';
import { StockMovementQueryDto } from './dto/movement-query.dto';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get all inventory items with filtering and pagination
   */
  async findAll(query: InventoryQueryDto) {
    const { locationId, productId, search, status, page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (locationId) {
      where.locationId = locationId;
    }

    if (productId) {
      where.productId = productId;
    }

    if (search) {
      const products = await this.prisma.product.findMany({
        where: {
          OR: [
            { name: { contains: search } },
            { sku: { contains: search } },
          ],
        },
        select: { id: true },
      });
      where.productId = { in: products.map((p) => p.id) };
    }

    // Filter by stock status
    if (status && status !== StockStatus.ALL) {
      if (status === StockStatus.OUT_OF_STOCK) {
        where.quantity = { lte: 0 };
      } else if (status === StockStatus.LOW_STOCK) {
        const inventory = await this.prisma.inventory.findMany({
          where,
          include: { product: true },
        });
        const lowStockIds = inventory
          .filter((inv) => {
            const available = inv.quantity - inv.reservedQuantity;
            return available > 0 && available <= inv.product.minStockLevel;
          })
          .map((inv) => inv.id);
        where.id = { in: lowStockIds };
      } else if (status === StockStatus.IN_STOCK) {
        const inventory = await this.prisma.inventory.findMany({
          where,
          include: { product: true },
        });
        const inStockIds = inventory
          .filter((inv) => {
            const available = inv.quantity - inv.reservedQuantity;
            return available > inv.product.minStockLevel;
          })
          .map((inv) => inv.id);
        where.id = { in: inStockIds };
      }
    }

    const [items, total] = await Promise.all([
      this.prisma.inventory.findMany({
        where,
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sku: true,
              minStockLevel: true,
              condition: true,
            },
          },
          location: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          bin: {
            select: {
              id: true,
              code: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.inventory.count({ where }),
    ]);

    // Calculate available quantity and stock status for each item
    const enrichedItems = items.map((item) => ({
      ...item,
      available: item.quantity - item.reservedQuantity,
      stockStatus: this.getStockStatus(item.quantity, item.reservedQuantity, item.product.minStockLevel),
    }));

    return {
      items: enrichedItems,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get inventory by ID
   */
  async findOne(id: string) {
    const inventory = await this.prisma.inventory.findUnique({
      where: { id },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
            barcode: true,
            minStockLevel: true,
            reorderQuantity: true,
            condition: true,
            costPrice: true,
            sellingPrice: true,
          },
        },
        location: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        bin: {
          select: {
            id: true,
            code: true,
            capacity: true,
            currentItems: true,
          },
        },
      },
    });

    if (!inventory) {
      throw new NotFoundException(`Inventory item with ID ${id} not found`);
    }

    return {
      ...inventory,
      available: inventory.quantity - inventory.reservedQuantity,
      stockStatus: this.getStockStatus(
        inventory.quantity,
        inventory.reservedQuantity,
        inventory.product.minStockLevel
      ),
    };
  }

  /**
   * Get inventory by product and location
   */
  async findByProductAndLocation(productId: string, locationId: string) {
    const inventory = await this.prisma.inventory.findUnique({
      where: {
        productId_locationId: {
          productId,
          locationId,
        },
      },
      include: {
        product: true,
        location: true,
        bin: true,
      },
    });

    if (!inventory) {
      return null;
    }

    return {
      ...inventory,
      available: inventory.quantity - inventory.reservedQuantity,
      stockStatus: this.getStockStatus(
        inventory.quantity,
        inventory.reservedQuantity,
        inventory.product.minStockLevel
      ),
    };
  }

  /**
   * Create new inventory record
   * SIMPLIFIED FOR PERSONAL USE - All fields optional with defaults
   */
  async create(data: CreateInventoryDto) {
    // For personal use, skip validation if productId or locationId not provided
    // Use first available product/location or create defaults
    let productId = data.productId;
    let locationId = data.locationId;

    // If productId not provided, get first product or skip
    if (!productId) {
      const firstProduct = await this.prisma.product.findFirst();
      if (!firstProduct) {
        throw new BadRequestException('No products available. Please create a product first.');
      }
      productId = firstProduct.id;
    }

    // If locationId not provided, get first location or use default
    if (!locationId) {
      const firstLocation = await this.prisma.location.findFirst();
      if (!firstLocation) {
        throw new BadRequestException('No locations available. Please create a location first.');
      }
      locationId = firstLocation.id;
    }

    // Check if inventory already exists for this product/location
    const existing = await this.prisma.inventory.findUnique({
      where: {
        productId_locationId: {
          productId,
          locationId,
        },
      },
    });

    if (existing) {
      throw new BadRequestException(
        `Inventory already exists for product ${productId} at location ${locationId}`
      );
    }

    // Verify product exists
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${productId} not found`);
    }

    // Verify location exists
    const location = await this.prisma.location.findUnique({
      where: { id: locationId },
    });

    if (!location) {
      throw new NotFoundException(`Location with ID ${locationId} not found`);
    }

    // Verify bin if provided
    if (data.binId) {
      const bin = await this.prisma.bin.findUnique({
        where: { id: data.binId },
      });
      if (!bin) {
        throw new NotFoundException(`Bin with ID ${data.binId} not found`);
      }
    }

    const inventory = await this.prisma.inventory.create({
      data: {
        productId,
        locationId,
        binId: data.binId,
        quantity: data.quantity || 0,
        reservedQuantity: data.reservedQuantity || 0,
      },
      include: {
        product: true,
        location: true,
        bin: true,
      },
    });

    // Create initial stock movement if quantity > 0
    if (data.quantity && data.quantity > 0) {
      await this.createStockMovement({
        inventoryId: inventory.id,
        type: StockMovementType.PURCHASE,
        quantity: data.quantity,
        previousQty: 0,
        newQty: data.quantity,
        notes: 'Initial inventory creation',
      });
    }

    return {
      ...inventory,
      available: inventory.quantity - inventory.reservedQuantity,
      stockStatus: this.getStockStatus(
        inventory.quantity,
        inventory.reservedQuantity,
        product.minStockLevel
      ),
    };
  }

  /**
   * Update inventory
   */
  async update(id: string, data: UpdateInventoryDto) {
    const inventory = await this.prisma.inventory.findUnique({
      where: { id },
      include: { product: true },
    });

    if (!inventory) {
      throw new NotFoundException(`Inventory item with ID ${id} not found`);
    }

    const updateData: any = {};

    if (data.quantity !== undefined) {
      updateData.quantity = data.quantity;
    }

    if (data.reservedQuantity !== undefined) {
      updateData.reservedQuantity = data.reservedQuantity;
    }

    if (data.binId !== undefined) {
      updateData.binId = data.binId;
    }

    if (data.lastCountedAt !== undefined) {
      updateData.lastCountedAt = data.lastCountedAt;
    }

    const updated = await this.prisma.inventory.update({
      where: { id },
      data: updateData,
      include: {
        product: true,
        location: true,
        bin: true,
      },
    });

    return {
      ...updated,
      available: updated.quantity - updated.reservedQuantity,
      stockStatus: this.getStockStatus(
        updated.quantity,
        updated.reservedQuantity,
        updated.product.minStockLevel
      ),
    };
  }

  /**
   * Adjust stock level (increase or decrease)
   */
  async adjustStock(id: string, data: StockAdjustmentDto) {
    const inventory = await this.prisma.inventory.findUnique({
      where: { id },
      include: { product: true },
    });

    if (!inventory) {
      throw new NotFoundException(`Inventory item with ID ${id} not found`);
    }

    const quantity = data.quantity ?? 0;
    const type = data.type ?? StockMovementType.ADJUSTMENT;
    const previousQty = inventory.quantity;
    const newQty = previousQty + quantity;

    if (newQty < 0) {
      throw new BadRequestException('Adjustment would result in negative stock');
    }

    // Update inventory
    const updated = await this.prisma.inventory.update({
      where: { id },
      data: { quantity: newQty },
      include: {
        product: true,
        location: true,
        bin: true,
      },
    });

    // Create stock movement record
    await this.createStockMovement({
      inventoryId: id,
      type,
      quantity,
      previousQty,
      newQty,
      referenceType: data.referenceType,
      referenceId: data.referenceId,
      notes: data.notes,
    });

    return {
      ...updated,
      available: updated.quantity - updated.reservedQuantity,
      stockStatus: this.getStockStatus(
        updated.quantity,
        updated.reservedQuantity,
        updated.product.minStockLevel
      ),
      movement: {
        previousQty,
        newQty,
        adjustment: data.quantity,
      },
    };
  }

  /**
   * Get stock movements
   */
  async getStockMovements(query: StockMovementQueryDto) {
    const { inventoryId, type, referenceType, referenceId, startDate, endDate, page = 1, limit = 50 } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (inventoryId) {
      where.inventoryId = inventoryId;
    }

    if (type) {
      where.type = type;
    }

    if (referenceType) {
      where.referenceType = referenceType;
    }

    if (referenceId) {
      where.referenceId = referenceId;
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

    const [movements, total] = await Promise.all([
      this.prisma.stockMovement.findMany({
        where,
        include: {
          inventory: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  sku: true,
                },
              },
              location: {
                select: {
                  id: true,
                  name: true,
                  code: true,
                },
              },
            },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.stockMovement.count({ where }),
    ]);

    return {
      movements,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get low stock items
   */
  async getLowStockItems(locationId?: string) {
    const where: any = {};

    if (locationId) {
      where.locationId = locationId;
    }

    const inventory = await this.prisma.inventory.findMany({
      where,
      include: {
        product: {
          select: {
            id: true,
            name: true,
            sku: true,
            minStockLevel: true,
            reorderQuantity: true,
          },
        },
        location: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    const lowStockItems = inventory.filter((item) => {
      const available = item.quantity - item.reservedQuantity;
      return available <= item.product.minStockLevel;
    });

    return lowStockItems.map((item) => ({
      ...item,
      available: item.quantity - item.reservedQuantity,
      stockStatus: this.getStockStatus(
        item.quantity,
        item.reservedQuantity,
        item.product.minStockLevel
      ),
      needsReorder: (item.quantity - item.reservedQuantity) <= 0,
      suggestedOrderQty: item.product.reorderQuantity || 0,
    }));
  }

  /**
   * Get inventory summary statistics
   */
  async getSummary(locationId?: string) {
    const where: any = {};
    if (locationId) {
      where.locationId = locationId;
    }

    const inventory = await this.prisma.inventory.findMany({
      where,
      include: {
        product: {
          select: {
            minStockLevel: true,
            costPrice: true,
          },
        },
      },
    });

    const totalProducts = inventory.length;
    const totalValue = inventory.reduce(
      (sum, item) => sum + Number(item.quantity) * Number(item.product.costPrice),
      0
    );

    let lowStockCount = 0;
    let outOfStockCount = 0;

    inventory.forEach((item) => {
      const available = item.quantity - item.reservedQuantity;
      if (available <= 0) {
        outOfStockCount++;
      } else if (available <= item.product.minStockLevel) {
        lowStockCount++;
      }
    });

    return {
      totalProducts,
      totalValue,
      lowStockCount,
      outOfStockCount,
      inStockCount: totalProducts - lowStockCount - outOfStockCount,
    };
  }

  /**
   * Create stock movement record
   */
  private async createStockMovement(data: {
    inventoryId: string;
    type: StockMovementType;
    quantity: number;
    previousQty: number;
    newQty: number;
    referenceType?: string;
    referenceId?: string;
    notes?: string;
  }) {
    return this.prisma.stockMovement.create({
      data: {
        inventoryId: data.inventoryId,
        type: data.type,
        quantity: data.quantity,
        previousQty: data.previousQty,
        newQty: data.newQty,
        referenceType: data.referenceType,
        referenceId: data.referenceId,
        notes: data.notes,
      },
    });
  }

  /**
   * Determine stock status
   */
  private getStockStatus(quantity: number, reserved: number, minStockLevel: number): string {
    const available = quantity - reserved;
    if (available <= 0) {
      return 'out_of_stock';
    }
    if (available <= minStockLevel) {
      return 'low_stock';
    }
    return 'in_stock';
  }
}
