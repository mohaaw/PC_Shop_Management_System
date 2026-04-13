import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { InventoryService } from '../../apps/api/src/modules/inventory/inventory.service';
import { PrismaService } from '../../apps/api/src/common/prisma.service';
import { CreateInventoryDto } from '../../apps/api/src/modules/inventory/dto/create-inventory.dto';
import { UpdateInventoryDto } from '../../apps/api/src/modules/inventory/dto/update-inventory.dto';
import { StockAdjustmentDto, StockMovementType } from '../../apps/api/src/modules/inventory/dto/stock-adjustment.dto';

/**
 * Unit Tests for InventoryService
 * 
 * Coverage:
 * - findAll with various filters
 * - findOne (success and not found)
 * - create (success and error cases)
 * - update (success and not found)
 * - adjustStock (success and error cases)
 * - getLowStockItems
 * - getSummary
 */
describe('InventoryService', () => {
  let service: InventoryService;
  let prisma: PrismaService;

  // Mock data
  const mockProduct = {
    id: 'product-1',
    name: 'Test Product',
    sku: 'TEST-001',
    minStockLevel: 10,
    reorderQuantity: 20,
    costPrice: 100,
    sellingPrice: 150,
    condition: 'new' as const,
  };

  const mockLocation = {
    id: 'location-1',
    name: 'Main Store',
    code: 'MAIN',
  };

  const mockInventory = {
    id: 'inventory-1',
    productId: mockProduct.id,
    locationId: mockLocation.id,
    quantity: 50,
    reservedQuantity: 5,
    lastCountedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    product: mockProduct,
    location: mockLocation,
    bin: null,
  };

  const mockPrismaService = {
    inventory: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    product: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    location: {
      findUnique: jest.fn(),
    },
    bin: {
      findUnique: jest.fn(),
    },
    stockMovement: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InventoryService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<InventoryService>(InventoryService);
    prisma = module.get<PrismaService>(PrismaService);

    // Reset all mocks
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return inventory items with pagination', async () => {
      mockPrismaService.inventory.findMany.mockResolvedValue([mockInventory]);
      mockPrismaService.inventory.count.mockResolvedValue(1);

      const result = await service.findAll({ page: 1, limit: 20 });

      expect(result).toEqual({
        items: [{
          ...mockInventory,
          available: 45,
          stockStatus: 'in_stock',
        }],
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      });
    });

    it('should filter by locationId', async () => {
      mockPrismaService.inventory.findMany.mockResolvedValue([]);
      mockPrismaService.inventory.count.mockResolvedValue(0);

      await service.findAll({ locationId: 'location-1' });

      expect(mockPrismaService.inventory.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { locationId: 'location-1' },
        }),
      );
    });

    it('should filter by productId', async () => {
      mockPrismaService.inventory.findMany.mockResolvedValue([]);
      mockPrismaService.inventory.count.mockResolvedValue(0);

      await service.findAll({ productId: 'product-1' });

      expect(mockPrismaService.inventory.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { productId: 'product-1' },
        }),
      );
    });

    it('should handle search by product name or SKU', async () => {
      mockPrismaService.product.findMany.mockResolvedValue([{ id: 'product-1' }]);
      mockPrismaService.inventory.findMany.mockResolvedValue([]);
      mockPrismaService.inventory.count.mockResolvedValue(0);

      await service.findAll({ search: 'test' });

      expect(mockPrismaService.product.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            OR: [
              { name: { contains: 'test' } },
              { sku: { contains: 'test' } },
            ],
          },
        }),
      );
    });

    it('should return empty results when no items found', async () => {
      mockPrismaService.inventory.findMany.mockResolvedValue([]);
      mockPrismaService.inventory.count.mockResolvedValue(0);

      const result = await service.findAll({});

      expect(result).toEqual({
        items: [],
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
      });
    });
  });

  describe('findOne', () => {
    it('should return inventory item by ID', async () => {
      mockPrismaService.inventory.findUnique.mockResolvedValue(mockInventory);

      const result = await service.findOne('inventory-1');

      expect(result).toEqual({
        ...mockInventory,
        available: 45,
        stockStatus: 'in_stock',
      });
      expect(mockPrismaService.inventory.findUnique).toHaveBeenCalledWith({
        where: { id: 'inventory-1' },
        include: expect.any(Object),
      });
    });

    it('should throw NotFoundException when inventory not found', async () => {
      mockPrismaService.inventory.findUnique.mockResolvedValue(null);

      await expect(service.findOne('non-existent')).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findOne('non-existent')).rejects.toThrow(
        'Inventory item with ID non-existent not found',
      );
    });
  });

  describe('create', () => {
    const createDto: CreateInventoryDto = {
      productId: 'product-1',
      locationId: 'location-1',
      quantity: 100,
    };

    it('should create new inventory record', async () => {
      mockPrismaService.inventory.findUnique.mockResolvedValue(null);
      mockPrismaService.product.findUnique.mockResolvedValue(mockProduct);
      mockPrismaService.location.findUnique.mockResolvedValue(mockLocation);
      mockPrismaService.inventory.create.mockResolvedValue(mockInventory);
      mockPrismaService.stockMovement.create.mockResolvedValue({});

      const result = await service.create(createDto);

      expect(result).toEqual({
        ...mockInventory,
        available: 45,
        stockStatus: 'in_stock',
      });
      expect(mockPrismaService.inventory.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          productId: 'product-1',
          locationId: 'location-1',
          quantity: 100,
        }),
        include: expect.any(Object),
      });
    });

    it('should throw BadRequestException when inventory already exists', async () => {
      mockPrismaService.inventory.findUnique.mockResolvedValue(mockInventory);

      await expect(service.create(createDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.create(createDto)).rejects.toThrow(
        'Inventory already exists for product',
      );
    });

    it('should throw NotFoundException when product not found', async () => {
      mockPrismaService.inventory.findUnique.mockResolvedValue(null);
      mockPrismaService.product.findUnique.mockResolvedValue(null);

      await expect(service.create(createDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.create(createDto)).rejects.toThrow(
        'Product with ID product-1 not found',
      );
    });

    it('should throw NotFoundException when location not found', async () => {
      mockPrismaService.inventory.findUnique.mockResolvedValue(null);
      mockPrismaService.product.findUnique.mockResolvedValue(mockProduct);
      mockPrismaService.location.findUnique.mockResolvedValue(null);

      await expect(service.create(createDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    const updateDto: UpdateInventoryDto = {
      quantity: 75,
      reservedQuantity: 10,
    };

    it('should update inventory record', async () => {
      mockPrismaService.inventory.findUnique.mockResolvedValue(mockInventory);
      mockPrismaService.inventory.update.mockResolvedValue({
        ...mockInventory,
        ...updateDto,
      });

      const result = await service.update('inventory-1', updateDto);

      expect(result.quantity).toBe(75);
      expect(result.reservedQuantity).toBe(10);
      expect(mockPrismaService.inventory.update).toHaveBeenCalledWith({
        where: { id: 'inventory-1' },
        data: expect.objectContaining(updateDto),
        include: expect.any(Object),
      });
    });

    it('should throw NotFoundException when inventory not found', async () => {
      mockPrismaService.inventory.findUnique.mockResolvedValue(null);

      await expect(service.update('non-existent', updateDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('adjustStock', () => {
    const adjustmentDto: StockAdjustmentDto = {
      type: StockMovementType.SALE,
      quantity: -10,
      notes: 'Test adjustment',
    };

    it('should adjust stock level positively', async () => {
      mockPrismaService.inventory.findUnique.mockResolvedValue(mockInventory);
      mockPrismaService.inventory.update.mockResolvedValue({
        ...mockInventory,
        quantity: 60,
      });
      mockPrismaService.stockMovement.create.mockResolvedValue({});

      const result = await service.adjustStock('inventory-1', {
        ...adjustmentDto,
        quantity: 10,
      });

      expect(result.quantity).toBe(60);
      expect(result.movement).toEqual({
        previousQty: 50,
        newQty: 60,
        adjustment: 10,
      });
    });

    it('should adjust stock level negatively', async () => {
      mockPrismaService.inventory.findUnique.mockResolvedValue(mockInventory);
      mockPrismaService.inventory.update.mockResolvedValue({
        ...mockInventory,
        quantity: 40,
      });
      mockPrismaService.stockMovement.create.mockResolvedValue({});

      const result = await service.adjustStock('inventory-1', adjustmentDto);

      expect(result.quantity).toBe(40);
      expect(result.movement.adjustment).toBe(-10);
    });

    it('should throw BadRequestException for negative stock', async () => {
      mockPrismaService.inventory.findUnique.mockResolvedValue(mockInventory);

      await expect(
        service.adjustStock('inventory-1', {
          ...adjustmentDto,
          quantity: -100,
        }),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.adjustStock('inventory-1', {
          ...adjustmentDto,
          quantity: -100,
        }),
      ).rejects.toThrow('Adjustment would result in negative stock');
    });

    it('should throw NotFoundException when inventory not found', async () => {
      mockPrismaService.inventory.findUnique.mockResolvedValue(null);

      await expect(
        service.adjustStock('non-existent', adjustmentDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getLowStockItems', () => {
    it('should return items below minimum stock level', async () => {
      const lowStockInventory = {
        ...mockInventory,
        quantity: 5,
        reservedQuantity: 0,
      };

      mockPrismaService.inventory.findMany.mockResolvedValue([lowStockInventory]);

      const result = await service.getLowStockItems();

      expect(result).toHaveLength(1);
      expect(result[0].available).toBe(5);
      expect(result[0].stockStatus).toBe('low_stock');
      expect(result[0].needsReorder).toBe(true);
    });

    it('should filter by locationId', async () => {
      mockPrismaService.inventory.findMany.mockResolvedValue([]);

      await service.getLowStockItems('location-1');

      expect(mockPrismaService.inventory.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { locationId: 'location-1' },
        }),
      );
    });

    it('should return empty array when no low stock items', async () => {
      mockPrismaService.inventory.findMany.mockResolvedValue([mockInventory]);

      const result = await service.getLowStockItems();

      expect(result).toHaveLength(0);
    });
  });

  describe('getSummary', () => {
    it('should return inventory summary statistics', async () => {
      const inventoryItems = [
        { ...mockInventory, quantity: 100, product: { minStockLevel: 10, costPrice: 100 } },
        { ...mockInventory, id: 'inv-2', quantity: 5, product: { minStockLevel: 10, costPrice: 50 } },
        { ...mockInventory, id: 'inv-3', quantity: 0, product: { minStockLevel: 10, costPrice: 75 } },
      ];

      mockPrismaService.inventory.findMany.mockResolvedValue(inventoryItems);

      const result = await service.getSummary();

      expect(result).toEqual({
        totalProducts: 3,
        totalValue: 100 * 100 + 5 * 50 + 0 * 75,
        lowStockCount: 1,
        outOfStockCount: 1,
        inStockCount: 1,
      });
    });

    it('should filter summary by locationId', async () => {
      mockPrismaService.inventory.findMany.mockResolvedValue([]);

      await service.getSummary('location-1');

      expect(mockPrismaService.inventory.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { locationId: 'location-1' },
        }),
      );
    });
  });

  describe('getStockStatus helper', () => {
    // This is a private method, but we can test it indirectly
    it('should classify out_of_stock when quantity <= 0', async () => {
      const outOfStockInventory = { ...mockInventory, quantity: 0, reservedQuantity: 0 };
      mockPrismaService.inventory.findUnique.mockResolvedValue(outOfStockInventory);

      const result = await service.findOne('inventory-1');
      expect(result.stockStatus).toBe('out_of_stock');
    });

    it('should classify low_stock when available <= minStockLevel', async () => {
      const lowStockInventory = { ...mockInventory, quantity: 8, reservedQuantity: 0 };
      mockPrismaService.inventory.findUnique.mockResolvedValue(lowStockInventory);

      const result = await service.findOne('inventory-1');
      expect(result.stockStatus).toBe('low_stock');
    });

    it('should classify in_stock when available > minStockLevel', async () => {
      mockPrismaService.inventory.findUnique.mockResolvedValue(mockInventory);

      const result = await service.findOne('inventory-1');
      expect(result.stockStatus).toBe('in_stock');
    });
  });
});
