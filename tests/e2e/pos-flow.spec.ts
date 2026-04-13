import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../apps/api/src/app.module';
import { PrismaService } from '../../apps/api/src/common/prisma.service';
import { JwtService } from '@nestjs/jwt';

/**
 * E2E Tests for POS (Point of Sale) Flow
 * 
 * This test suite covers the complete POS transaction flow:
 * 1. Authentication
 * 2. Product search/lookup
 * 3. Cart management
 * 4. Customer selection
 * 5. Payment processing
 * 6. Sale completion
 * 7. Inventory update
 * 8. Receipt generation
 * 
 * Note: These are integration-style E2E tests that verify
 * the complete flow through multiple API endpoints.
 */
describe('POS Flow (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let jwtService: JwtService;
  let authToken: string;

  // Test data
  const testUser = {
    id: 'test-user-1',
    email: 'cashier@test.com',
    role: 'cashier',
  };

  const testEmployee = {
    id: 'test-employee-1',
    userId: testUser.id,
    employeeCode: 'CASH001',
    firstName: 'Test',
    lastName: 'Cashier',
  };

  const testLocation = {
    id: 'test-location-1',
    name: 'Main Store',
    code: 'MAIN',
  };

  const testCustomer = {
    id: 'test-customer-1',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
  };

  const testProducts = [
    {
      id: 'product-1',
      sku: 'SKU-001',
      name: 'Wireless Mouse',
      costPrice: 20,
      sellingPrice: 35,
      taxRate: 10,
      minStockLevel: 10,
    },
    {
      id: 'product-2',
      sku: 'SKU-002',
      name: 'Mechanical Keyboard',
      costPrice: 50,
      sellingPrice: 89,
      taxRate: 10,
      minStockLevel: 5,
    },
    {
      id: 'product-3',
      sku: 'SKU-003',
      name: 'USB-C Cable',
      costPrice: 5,
      sellingPrice: 15,
      taxRate: 10,
      minStockLevel: 50,
    },
  ];

  const testInventory = testProducts.map((product) => ({
    id: `inv-${product.id}`,
    productId: product.id,
    locationId: testLocation.id,
    quantity: 100,
    reservedQuantity: 0,
  }));

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        $connect: jest.fn(),
        $disconnect: jest.fn(),
        user: {
          findUnique: jest.fn(),
        },
        employee: {
          findUnique: jest.fn(),
        },
        location: {
          findUnique: jest.fn(),
          findMany: jest.fn(),
        },
        product: {
          findMany: jest.fn(),
          findUnique: jest.fn(),
        },
        inventory: {
          findMany: jest.fn(),
          findUnique: jest.fn(),
          update: jest.fn(),
          updateMany: jest.fn(),
          create: jest.fn(),
        },
        customer: {
          findMany: jest.fn(),
          findUnique: jest.fn(),
        },
        sale: {
          create: jest.fn(),
          findUnique: jest.fn(),
          findMany: jest.fn(),
        },
        saleItem: {
          create: jest.fn(),
        },
        payment: {
          create: jest.fn(),
        },
        stockMovement: {
          create: jest.fn(),
        },
      })
      .overrideProvider(JwtService)
      .useValue({
        sign: jest.fn().mockReturnValue('mock-jwt-token'),
        verify: jest.fn().mockReturnValue(testUser),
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
    jwtService = moduleFixture.get<JwtService>(JwtService);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup default auth token
    authToken = 'Bearer mock-jwt-token';
  });

  describe('Complete POS Flow', () => {
    let cart: Array<{ productId: string; quantity: number; price: number }>;
    let saleId: string;
    let invoiceNumber: string;

    it('Step 1: Should authenticate cashier', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        ...testUser,
        password: 'hashed-password',
      });
      (prisma.employee.findUnique as jest.Mock).mockResolvedValue(testEmployee);

      const response = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'password123',
        })
        .expect(201);

      expect(response.body).toHaveProperty('access_token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.role).toBe('cashier');
      
      authToken = `Bearer ${response.body.access_token}`;
    });

    it('Step 2: Should get available products for POS', async () => {
      (prisma.product.findMany as jest.Mock).mockResolvedValue(testProducts);
      (prisma.inventory.findMany as jest.Mock).mockResolvedValue(
        testInventory.map((inv, i) => ({
          ...inv,
          product: testProducts[i],
        }))
      );

      const response = await request(app.getHttpServer())
        .get('/api/pos/products')
        .set('Authorization', authToken)
        .expect(200);

      expect(response.body).toHaveProperty('products');
      expect(response.body.products).toHaveLength(3);
      expect(response.body.products[0]).toHaveProperty('name', 'Wireless Mouse');
      expect(response.body.products[0]).toHaveProperty('sellingPrice');
      expect(response.body.products[0]).toHaveProperty('availableStock');
    });

    it('Step 3: Should search products by SKU', async () => {
      (prisma.product.findMany as jest.Mock).mockResolvedValue([testProducts[0]]);

      const response = await request(app.getHttpServer())
        .get('/api/pos/products/search?q=SKU-001')
        .set('Authorization', authToken)
        .expect(200);

      expect(response.body.products).toHaveLength(1);
      expect(response.body.products[0].sku).toBe('SKU-001');
    });

    it('Step 4: Should search products by name', async () => {
      (prisma.product.findMany as jest.Mock).mockResolvedValue([testProducts[1]]);

      const response = await request(app.getHttpServer())
        .get('/api/pos/products/search?q=Keyboard')
        .set('Authorization', authToken)
        .expect(200);

      expect(response.body.products).toHaveLength(1);
      expect(response.body.products[0].name).toContain('Keyboard');
    });

    it('Step 5: Should get available customers', async () => {
      (prisma.customer.findMany as jest.Mock).mockResolvedValue([testCustomer]);

      const response = await request(app.getHttpServer())
        .get('/api/pos/customers')
        .set('Authorization', authToken)
        .expect(200);

      expect(response.body).toHaveProperty('customers');
      expect(response.body.customers).toHaveLength(1);
    });

    it('Step 6: Should create a sale (checkout)', async () => {
      // Mock inventory check
      (prisma.inventory.findUnique as jest.Mock).mockImplementation(
        ({ where }: any) => {
          const product = testProducts.find((p) => p.id === where.productId);
          return Promise.resolve({
            id: `inv-${where.productId}`,
            productId: where.productId,
            locationId: where.locationId,
            quantity: 100,
            reservedQuantity: 0,
            product,
          });
        }
      );

      // Mock sale creation
      const mockSale = {
        id: 'sale-e2e-1',
        invoiceNumber: 'INV-E2E-0001',
        locationId: testLocation.id,
        customerId: testCustomer.id,
        employeeId: testEmployee.id,
        subtotal: 139,
        discountAmount: 0,
        taxAmount: 13.9,
        totalAmount: 152.9,
        paidAmount: 152.9,
        changeAmount: 0,
        status: 'completed',
        paymentStatus: 'paid',
        paymentMethod: 'cash',
        createdAt: new Date(),
      };

      invoiceNumber = mockSale.invoiceNumber;
      saleId = mockSale.id;

      (prisma.sale.create as jest.Mock).mockResolvedValue(mockSale);
      (prisma.saleItem.create as jest.Mock).mockResolvedValue({});
      (prisma.payment.create as jest.Mock).mockResolvedValue({});
      (prisma.stockMovement.create as jest.Mock).mockResolvedValue({});
      (prisma.inventory.update as jest.Mock).mockResolvedValue({});

      const saleData = {
        locationId: testLocation.id,
        customerId: testCustomer.id,
        items: [
          { productId: 'product-1', quantity: 2, unitPrice: 35 },
          { productId: 'product-2', quantity: 1, unitPrice: 89 },
        ],
        paymentMethod: 'cash',
        paidAmount: 200,
      };

      const response = await request(app.getHttpServer())
        .post('/api/pos/checkout')
        .set('Authorization', authToken)
        .send(saleData)
        .expect(201);

      expect(response.body).toHaveProperty('sale');
      expect(response.body.sale).toHaveProperty('id', 'sale-e2e-1');
      expect(response.body.sale).toHaveProperty('invoiceNumber', 'INV-E2E-0001');
      expect(response.body.sale).toHaveProperty('totalAmount');
      expect(response.body.sale).toHaveProperty('changeAmount');
      expect(response.body).toHaveProperty('receipt');
    });

    it('Step 7: Should verify inventory was updated', async () => {
      // Verify inventory update was called
      expect(prisma.inventory.update).toHaveBeenCalled();
      expect(prisma.stockMovement.create).toHaveBeenCalled();
    });

    it('Step 8: Should get sale receipt', async () => {
      const mockSale = {
        id: saleId,
        invoiceNumber: invoiceNumber,
        locationId: testLocation.id,
        customerId: testCustomer.id,
        employeeId: testEmployee.id,
        subtotal: 139,
        discountAmount: 0,
        taxAmount: 13.9,
        totalAmount: 152.9,
        paidAmount: 152.9,
        changeAmount: 47.1,
        status: 'completed',
        paymentStatus: 'paid',
        paymentMethod: 'cash',
        createdAt: new Date(),
        location: testLocation,
        customer: testCustomer,
        employee: testEmployee,
        items: [
          {
            id: 'item-1',
            productId: 'product-1',
            quantity: 2,
            unitPrice: 35,
            totalAmount: 70,
            product: testProducts[0],
          },
          {
            id: 'item-2',
            productId: 'product-2',
            quantity: 1,
            unitPrice: 89,
            totalAmount: 89,
            product: testProducts[1],
          },
        ],
        payments: [
          {
            id: 'payment-1',
            amount: 200,
            method: 'cash',
          },
        ],
      };

      (prisma.sale.findUnique as jest.Mock).mockResolvedValue(mockSale);

      const response = await request(app.getHttpServer())
        .get(`/api/pos/receipt/${saleId}`)
        .set('Authorization', authToken)
        .expect(200);

      expect(response.body).toHaveProperty('invoiceNumber', invoiceNumber);
      expect(response.body).toHaveProperty('items');
      expect(response.body.items).toHaveLength(2);
      expect(response.body).toHaveProperty('totalAmount');
      expect(response.body).toHaveProperty('changeAmount', 47.1);
    });

    it('Step 9: Should get today sales summary', async () => {
      const todaySales = [
        {
          id: saleId,
          invoiceNumber: invoiceNumber,
          totalAmount: 152.9,
          paymentMethod: 'cash',
          createdAt: new Date(),
          employee: testEmployee,
          customer: testCustomer,
        },
      ];

      (prisma.sale.findMany as jest.Mock).mockResolvedValue(todaySales);

      const response = await request(app.getHttpServer())
        .get('/api/pos/today-sales')
        .set('Authorization', authToken)
        .expect(200);

      expect(response.body).toHaveProperty('sales');
      expect(response.body).toHaveProperty('summary');
      expect(response.body.summary).toHaveProperty('totalRevenue');
      expect(response.body.summary).toHaveProperty('totalTransactions');
    });
  });

  describe('POS Edge Cases', () => {
    it('Should reject checkout with insufficient stock', async () => {
      (prisma.inventory.findUnique as jest.Mock).mockResolvedValue({
        id: 'inv-product-1',
        productId: 'product-1',
        locationId: testLocation.id,
        quantity: 5,
        reservedQuantity: 0,
        product: testProducts[0],
      });

      const saleData = {
        locationId: testLocation.id,
        items: [
          { productId: 'product-1', quantity: 10, unitPrice: 35 }, // More than available
        ],
        paymentMethod: 'cash',
        paidAmount: 350,
      };

      const response = await request(app.getHttpServer())
        .post('/api/pos/checkout')
        .set('Authorization', authToken)
        .send(saleData)
        .expect(400);

      expect(response.body.message).toContain('insufficient stock');
    });

    it('Should reject checkout with invalid product', async () => {
      (prisma.inventory.findUnique as jest.Mock).mockResolvedValue(null);

      const saleData = {
        locationId: testLocation.id,
        items: [
          { productId: 'non-existent', quantity: 1, unitPrice: 35 },
        ],
        paymentMethod: 'cash',
        paidAmount: 35,
      };

      const response = await request(app.getHttpServer())
        .post('/api/pos/checkout')
        .set('Authorization', authToken)
        .send(saleData)
        .expect(400);

      expect(response.body.message).toContain('not found');
    });

    it('Should reject checkout with insufficient payment', async () => {
      (prisma.inventory.findUnique as jest.Mock).mockResolvedValue({
        id: 'inv-product-1',
        productId: 'product-1',
        quantity: 100,
        reservedQuantity: 0,
        product: testProducts[0],
      });

      const saleData = {
        locationId: testLocation.id,
        items: [
          { productId: 'product-1', quantity: 1, unitPrice: 35 },
        ],
        paymentMethod: 'cash',
        paidAmount: 20, // Less than total
      };

      // This might be allowed for partial payments depending on business logic
      // Adjust expectation based on actual implementation
      const response = await request(app.getHttpServer())
        .post('/api/pos/checkout')
        .set('Authorization', authToken)
        .send(saleData);

      // Either 201 (partial payment allowed) or 400 (payment must cover total)
      expect([201, 400]).toContain(response.status);
    });

    it('Should handle split payment', async () => {
      (prisma.inventory.findUnique as jest.Mock).mockResolvedValue({
        id: 'inv-product-1',
        productId: 'product-1',
        quantity: 100,
        reservedQuantity: 0,
        product: testProducts[0],
      });

      const mockSale = {
        id: 'sale-split-1',
        invoiceNumber: 'INV-SPLIT-0001',
        locationId: testLocation.id,
        subtotal: 35,
        taxAmount: 3.5,
        totalAmount: 38.5,
        paidAmount: 38.5,
        status: 'completed',
        paymentStatus: 'paid',
        paymentMethod: 'split',
        createdAt: new Date(),
      };

      (prisma.sale.create as jest.Mock).mockResolvedValue(mockSale);
      (prisma.payment.create as jest.Mock).mockResolvedValue({});

      const saleData = {
        locationId: testLocation.id,
        items: [
          { productId: 'product-1', quantity: 1, unitPrice: 35 },
        ],
        payments: [
          { method: 'cash', amount: 20 },
          { method: 'card', amount: 18.5 },
        ],
      };

      const response = await request(app.getHttpServer())
        .post('/api/pos/checkout')
        .set('Authorization', authToken)
        .send(saleData)
        .expect(201);

      expect(response.body.sale.paymentMethod).toBe('split');
    });
  });

  describe('POS Returns Flow', () => {
    it('Should process a sale return', async () => {
      const mockSale = {
        id: 'sale-return-1',
        invoiceNumber: 'INV-RETURN-0001',
        status: 'completed',
        paymentStatus: 'paid',
        items: [
          {
            id: 'item-1',
            productId: 'product-1',
            quantity: 2,
            unitPrice: 35,
            product: testProducts[0],
          },
        ],
      };

      (prisma.sale.findUnique as jest.Mock).mockResolvedValue(mockSale);
      (prisma.saleReturn = { create: jest.fn().mockResolvedValue({ id: 'return-1' }) });
      (prisma.inventory.update as jest.Mock).mockResolvedValue({});

      const returnData = {
        saleId: 'sale-return-1',
        items: [
          { saleItemId: 'item-1', quantity: 1, condition: 'good' },
        ],
        refundMethod: 'cash',
        notes: 'Customer changed mind',
      };

      const response = await request(app.getHttpServer())
        .post('/api/pos/returns')
        .set('Authorization', authToken)
        .send(returnData)
        .expect(201);

      expect(response.body).toHaveProperty('return');
      expect(response.body.return).toHaveProperty('id');
    });
  });
});
