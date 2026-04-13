import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../apps/api/src/app.module';
import { PrismaService } from '../../apps/api/src/common/prisma.service';

/**
 * Integration Tests for Inventory API
 * 
 * These tests verify the complete inventory API endpoints
 * including authentication, validation, and database operations.
 * 
 * Note: These tests require a test database connection.
 * In CI/CD, use a dedicated test database or mock the Prisma client.
 */
describe('Inventory API (Integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let authToken: string;

  // Test data
  const testLocation = {
    id: 'test-location-1',
    name: 'Test Location',
    code: 'TEST',
  };

  const testProduct = {
    id: 'test-product-1',
    sku: 'TEST-SKU-001',
    name: 'Test Product',
    costPrice: 100,
    sellingPrice: 150,
    minStockLevel: 10,
  };

  const testInventory = {
    productId: testProduct.id,
    locationId: testLocation.id,
    quantity: 100,
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        // Mock Prisma for integration tests
        $connect: jest.fn(),
        $disconnect: jest.fn(),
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
        stockMovement: {
          create: jest.fn(),
          findMany: jest.fn(),
          count: jest.fn(),
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    prisma = moduleFixture.get<PrismaService>(PrismaService);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/inventory', () => {
    it('should return paginated inventory list', async () => {
      const mockInventory = [
        {
          id: 'inv-1',
          ...testInventory,
          quantity: 100,
          reservedQuantity: 10,
          product: testProduct,
          location: testLocation,
        },
      ];

      (prisma.inventory.findMany as jest.Mock).mockResolvedValue(mockInventory);
      (prisma.inventory.count as jest.Mock).mockResolvedValue(1);

      const response = await request(app.getHttpServer())
        .get('/api/inventory')
        .expect(200);

      expect(response.body).toHaveProperty('items');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('page');
      expect(response.body).toHaveProperty('limit');
      expect(response.body).toHaveProperty('totalPages');
      expect(response.body.items).toHaveLength(1);
    });

    it('should filter by locationId query param', async () => {
      (prisma.inventory.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.inventory.count as jest.Mock).mockResolvedValue(0);

      const response = await request(app.getHttpServer())
        .get('/api/inventory?locationId=location-123')
        .expect(200);

      expect(prisma.inventory.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            locationId: 'location-123',
          }),
        }),
      );
    });

    it('should filter by productId query param', async () => {
      (prisma.inventory.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.inventory.count as jest.Mock).mockResolvedValue(0);

      const response = await request(app.getHttpServer())
        .get('/api/inventory?productId=product-123')
        .expect(200);

      expect(prisma.inventory.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            productId: 'product-123',
          }),
        }),
      );
    });

    it('should handle pagination parameters', async () => {
      (prisma.inventory.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.inventory.count as jest.Mock).mockResolvedValue(0);

      const response = await request(app.getHttpServer())
        .get('/api/inventory?page=2&limit=50')
        .expect(200);

      expect(prisma.inventory.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 50, // (page - 1) * limit = (2 - 1) * 50
          take: 50,
        }),
      );
    });

    it('should return empty array when no inventory exists', async () => {
      (prisma.inventory.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.inventory.count as jest.Mock).mockResolvedValue(0);

      const response = await request(app.getHttpServer())
        .get('/api/inventory')
        .expect(200);

      expect(response.body.items).toEqual([]);
      expect(response.body.total).toBe(0);
    });
  });

  describe('GET /api/inventory/:id', () => {
    it('should return single inventory item', async () => {
      const mockInventory = {
        id: 'inv-1',
        ...testInventory,
        quantity: 100,
        reservedQuantity: 10,
        product: testProduct,
        location: testLocation,
      };

      (prisma.inventory.findUnique as jest.Mock).mockResolvedValue(mockInventory);

      const response = await request(app.getHttpServer())
        .get('/api/inventory/inv-1')
        .expect(200);

      expect(response.body).toHaveProperty('id', 'inv-1');
      expect(response.body).toHaveProperty('productId');
      expect(response.body).toHaveProperty('locationId');
      expect(response.body).toHaveProperty('quantity');
      expect(response.body).toHaveProperty('available');
      expect(response.body).toHaveProperty('stockStatus');
    });

    it('should return 404 for non-existent inventory', async () => {
      (prisma.inventory.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app.getHttpServer())
        .get('/api/inventory/non-existent-id')
        .expect(404);

      expect(response.body).toHaveProperty('statusCode', 404);
      expect(response.body).toHaveProperty('message');
    });
  });

  describe('POST /api/inventory', () => {
    const validCreateData = {
      productId: 'product-123',
      locationId: 'location-123',
      quantity: 100,
    };

    it('should create new inventory item', async () => {
      // Mock existing checks
      (prisma.inventory.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.product.findUnique as jest.Mock).mockResolvedValue(testProduct);
      (prisma.location.findUnique as jest.Mock).mockResolvedValue(testLocation);

      // Mock creation
      const createdInventory = {
        id: 'inv-new',
        ...validCreateData,
        reservedQuantity: 0,
        product: testProduct,
        location: testLocation,
      };
      (prisma.inventory.create as jest.Mock).mockResolvedValue(createdInventory);
      (prisma.stockMovement.create as jest.Mock).mockResolvedValue({});

      const response = await request(app.getHttpServer())
        .post('/api/inventory')
        .send(validCreateData)
        .expect(201);

      expect(response.body).toHaveProperty('id', 'inv-new');
      expect(response.body.productId).toBe(validCreateData.productId);
      expect(response.body.locationId).toBe(validCreateData.locationId);
      expect(response.body.quantity).toBe(validCreateData.quantity);
    });

    it('should return 400 when inventory already exists', async () => {
      (prisma.inventory.findUnique as jest.Mock).mockResolvedValue({
        id: 'existing-inv',
        ...validCreateData,
      });

      const response = await request(app.getHttpServer())
        .post('/api/inventory')
        .send(validCreateData)
        .expect(400);

      expect(response.body).toHaveProperty('statusCode', 400);
      expect(response.body.message).toContain('already exists');
    });

    it('should return 400 for invalid data (missing required fields)', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/inventory')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('statusCode', 400);
    });

    it('should return 400 for invalid quantity (negative)', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/inventory')
        .send({
          productId: 'product-123',
          locationId: 'location-123',
          quantity: -10,
        })
        .expect(400);

      expect(response.body).toHaveProperty('statusCode', 400);
    });
  });

  describe('PATCH /api/inventory/:id', () => {
    const updateData = {
      quantity: 150,
      reservedQuantity: 20,
    };

    it('should update inventory item', async () => {
      const existingInventory = {
        id: 'inv-1',
        ...testInventory,
        quantity: 100,
        reservedQuantity: 10,
        product: testProduct,
        location: testLocation,
      };

      const updatedInventory = {
        ...existingInventory,
        ...updateData,
      };

      (prisma.inventory.findUnique as jest.Mock)
        .mockResolvedValueOnce(existingInventory)
        .mockResolvedValueOnce(updatedInventory);
      (prisma.inventory.update as jest.Mock).mockResolvedValue(updatedInventory);

      const response = await request(app.getHttpServer())
        .patch('/api/inventory/inv-1')
        .send(updateData)
        .expect(200);

      expect(response.body.quantity).toBe(150);
      expect(response.body.reservedQuantity).toBe(20);
    });

    it('should return 404 for non-existent inventory', async () => {
      (prisma.inventory.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app.getHttpServer())
        .patch('/api/inventory/non-existent')
        .send(updateData)
        .expect(404);

      expect(response.body).toHaveProperty('statusCode', 404);
    });

    it('should partially update (only provided fields)', async () => {
      const existingInventory = {
        id: 'inv-1',
        ...testInventory,
        quantity: 100,
        reservedQuantity: 10,
        product: testProduct,
        location: testLocation,
      };

      (prisma.inventory.findUnique as jest.Mock)
        .mockResolvedValueOnce(existingInventory)
        .mockResolvedValueOnce({ ...existingInventory, quantity: 200 });
      (prisma.inventory.update as jest.Mock).mockResolvedValue({
        ...existingInventory,
        quantity: 200,
      });

      await request(app.getHttpServer())
        .patch('/api/inventory/inv-1')
        .send({ quantity: 200 })
        .expect(200);

      // Verify only quantity was in the update data
      expect(prisma.inventory.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            quantity: 200,
          }),
        }),
      );
    });
  });

  describe('POST /api/inventory/:id/adjust', () => {
    it('should adjust stock positively', async () => {
      const existingInventory = {
        id: 'inv-1',
        ...testInventory,
        quantity: 100,
        reservedQuantity: 10,
        product: testProduct,
        location: testLocation,
      };

      (prisma.inventory.findUnique as jest.Mock)
        .mockResolvedValueOnce(existingInventory)
        .mockResolvedValueOnce({ ...existingInventory, quantity: 110 });
      (prisma.inventory.update as jest.Mock).mockResolvedValue({
        ...existingInventory,
        quantity: 110,
      });
      (prisma.stockMovement.create as jest.Mock).mockResolvedValue({});

      const response = await request(app.getHttpServer())
        .post('/api/inventory/inv-1/adjust')
        .send({
          type: 'purchase',
          quantity: 10,
          notes: 'Stock adjustment test',
        })
        .expect(200);

      expect(response.body.quantity).toBe(110);
      expect(response.body.movement).toBeDefined();
      expect(response.body.movement.adjustment).toBe(10);
    });

    it('should adjust stock negatively', async () => {
      const existingInventory = {
        id: 'inv-1',
        ...testInventory,
        quantity: 100,
        reservedQuantity: 10,
        product: testProduct,
        location: testLocation,
      };

      (prisma.inventory.findUnique as jest.Mock)
        .mockResolvedValueOnce(existingInventory)
        .mockResolvedValueOnce({ ...existingInventory, quantity: 90 });
      (prisma.inventory.update as jest.Mock).mockResolvedValue({
        ...existingInventory,
        quantity: 90,
      });
      (prisma.stockMovement.create as jest.Mock).mockResolvedValue({});

      const response = await request(app.getHttpServer())
        .post('/api/inventory/inv-1/adjust')
        .send({
          type: 'sale',
          quantity: -10,
        })
        .expect(200);

      expect(response.body.quantity).toBe(90);
      expect(response.body.movement.adjustment).toBe(-10);
    });

    it('should return 400 for negative stock result', async () => {
      const existingInventory = {
        id: 'inv-1',
        ...testInventory,
        quantity: 10,
        reservedQuantity: 0,
        product: testProduct,
        location: testLocation,
      };

      (prisma.inventory.findUnique as jest.Mock).mockResolvedValue(existingInventory);

      const response = await request(app.getHttpServer())
        .post('/api/inventory/inv-1/adjust')
        .send({
          type: 'sale',
          quantity: -20,
        })
        .expect(400);

      expect(response.body).toHaveProperty('statusCode', 400);
      expect(response.body.message).toContain('negative stock');
    });

    it('should return 404 for non-existent inventory', async () => {
      (prisma.inventory.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app.getHttpServer())
        .post('/api/inventory/non-existent/adjust')
        .send({
          type: 'purchase',
          quantity: 10,
        })
        .expect(404);

      expect(response.body).toHaveProperty('statusCode', 404);
    });
  });

  describe('GET /api/inventory/low-stock', () => {
    it('should return low stock items', async () => {
      const lowStockItems = [
        {
          id: 'inv-low',
          productId: 'product-1',
          locationId: 'location-1',
          quantity: 5,
          reservedQuantity: 0,
          product: { ...testProduct, minStockLevel: 10 },
          location: testLocation,
        },
      ];

      (prisma.inventory.findMany as jest.Mock).mockResolvedValue(lowStockItems);

      const response = await request(app.getHttpServer())
        .get('/api/inventory/low-stock')
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].quantity).toBe(5);
      expect(response.body[0].needsReorder).toBe(true);
    });

    it('should filter low stock by location', async () => {
      (prisma.inventory.findMany as jest.Mock).mockResolvedValue([]);

      const response = await request(app.getHttpServer())
        .get('/api/inventory/low-stock?locationId=location-123')
        .expect(200);

      expect(prisma.inventory.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { locationId: 'location-123' },
        }),
      );
    });
  });

  describe('GET /api/inventory/summary', () => {
    it('should return inventory summary', async () => {
      const inventoryItems = [
        { quantity: 100, reservedQuantity: 10, product: { minStockLevel: 10, costPrice: 100 } },
        { quantity: 5, reservedQuantity: 0, product: { minStockLevel: 10, costPrice: 50 } },
        { quantity: 0, reservedQuantity: 0, product: { minStockLevel: 10, costPrice: 75 } },
      ];

      (prisma.inventory.findMany as jest.Mock).mockResolvedValue(inventoryItems);

      const response = await request(app.getHttpServer())
        .get('/api/inventory/summary')
        .expect(200);

      expect(response.body).toHaveProperty('totalProducts', 3);
      expect(response.body).toHaveProperty('totalValue');
      expect(response.body).toHaveProperty('lowStockCount');
      expect(response.body).toHaveProperty('outOfStockCount');
      expect(response.body).toHaveProperty('inStockCount');
    });
  });

  describe('GET /api/inventory/movements', () => {
    it('should return stock movements', async () => {
      const movements = [
        {
          id: 'movement-1',
          inventoryId: 'inv-1',
          type: 'purchase',
          quantity: 100,
          previousQty: 0,
          newQty: 100,
          createdAt: new Date(),
        },
      ];

      (prisma.stockMovement.findMany as jest.Mock).mockResolvedValue(movements);
      (prisma.stockMovement.count as jest.Mock).mockResolvedValue(1);

      const response = await request(app.getHttpServer())
        .get('/api/inventory/movements')
        .expect(200);

      expect(response.body).toHaveProperty('movements');
      expect(response.body).toHaveProperty('total');
      expect(response.body.movements).toHaveLength(1);
    });

    it('should filter movements by inventoryId', async () => {
      (prisma.stockMovement.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.stockMovement.count as jest.Mock).mockResolvedValue(0);

      await request(app.getHttpServer())
        .get('/api/inventory/movements?inventoryId=inv-123')
        .expect(200);

      expect(prisma.stockMovement.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { inventoryId: 'inv-123' },
        }),
      );
    });

    it('should filter movements by type', async () => {
      (prisma.stockMovement.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.stockMovement.count as jest.Mock).mockResolvedValue(0);

      await request(app.getHttpServer())
        .get('/api/inventory/movements?type=sale')
        .expect(200);

      expect(prisma.stockMovement.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { type: 'sale' },
        }),
      );
    });
  });
});
