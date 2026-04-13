import { Test, TestingModule } from '@nestjs/testing';
import {
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { SalesService } from '../../apps/api/src/modules/sales/sales.service';
import { PrismaService } from '../../apps/api/src/common/prisma.service';

/**
 * Unit Tests for SalesService
 * 
 * Coverage:
 * - findAll with various filters
 * - findOne (success and not found)
 * - findByInvoiceNumber
 * - getTodaySales
 * - getStatistics
 * - cancelSale
 * - updatePaymentStatus
 * - addPayment
 * - getSaleReturns
 * - generateInvoiceData
 * - getRecentSales
 */
describe('SalesService', () => {
  let service: SalesService;
  let prisma: PrismaService;

  // Mock data
  const mockLocation = {
    id: 'location-1',
    name: 'Main Store',
    code: 'MAIN',
  };

  const mockEmployee = {
    id: 'employee-1',
    userId: 'user-1',
    employeeCode: 'EMP001',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
  };

  const mockCustomer = {
    id: 'customer-1',
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane@example.com',
    phone: '1234567890',
  };

  const mockProduct = {
    id: 'product-1',
    name: 'Test Product',
    sku: 'TEST-001',
    costPrice: 100,
    sellingPrice: 150,
  };

  const mockSaleItem = {
    id: 'item-1',
    saleId: 'sale-1',
    productId: mockProduct.id,
    quantity: 2,
    unitPrice: 150,
    discountAmount: 0,
    taxAmount: 30,
    totalAmount: 330,
    product: mockProduct,
  };

  const mockPayment = {
    id: 'payment-1',
    saleId: 'sale-1',
    amount: 330,
    method: 'cash' as const,
    reference: null,
  };

  const mockSale = {
    id: 'sale-1',
    invoiceNumber: 'INV-2024-0001',
    locationId: mockLocation.id,
    customerId: mockCustomer.id,
    employeeId: mockEmployee.id,
    subtotal: 300,
    discountAmount: 0,
    taxAmount: 30,
    totalAmount: 330,
    paidAmount: 330,
    changeAmount: 0,
    status: 'completed' as const,
    paymentStatus: 'paid' as const,
    paymentMethod: 'cash' as const,
    notes: null,
    createdAt: new Date(),
    location: mockLocation,
    customer: mockCustomer,
    employee: mockEmployee,
    items: [mockSaleItem],
    payments: [mockPayment],
    returns: [],
  };

  const mockPrismaService = {
    sale: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
      groupBy: jest.fn(),
      aggregate: jest.fn(),
    },
    saleItem: {
      aggregate: jest.fn(),
      groupBy: jest.fn(),
    },
    payment: {
      create: jest.fn(),
    },
    inventory: {
      updateMany: jest.fn(),
    },
    saleReturn: {
      findMany: jest.fn(),
    },
    product: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SalesService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<SalesService>(SalesService);
    prisma = module.get<PrismaService>(PrismaService);

    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return sales with pagination', async () => {
      mockPrismaService.sale.findMany.mockResolvedValue([mockSale]);
      mockPrismaService.sale.count.mockResolvedValue(1);

      const result = await service.findAll({ page: 1, limit: 20 });

      expect(result).toEqual({
        data: [mockSale],
        meta: {
          total: 1,
          page: 1,
          limit: 20,
          totalPages: 1,
        },
      });
    });

    it('should filter by status', async () => {
      mockPrismaService.sale.findMany.mockResolvedValue([]);
      mockPrismaService.sale.count.mockResolvedValue(0);

      await service.findAll({ status: 'completed' });

      expect(mockPrismaService.sale.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: 'completed' },
        }),
      );
    });

    it('should filter by paymentStatus', async () => {
      mockPrismaService.sale.findMany.mockResolvedValue([]);
      mockPrismaService.sale.count.mockResolvedValue(0);

      await service.findAll({ paymentStatus: 'paid' });

      expect(mockPrismaService.sale.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { paymentStatus: 'paid' },
        }),
      );
    });

    it('should filter by locationId', async () => {
      mockPrismaService.sale.findMany.mockResolvedValue([]);
      mockPrismaService.sale.count.mockResolvedValue(0);

      await service.findAll({ locationId: 'location-1' });

      expect(mockPrismaService.sale.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { locationId: 'location-1' },
        }),
      );
    });

    it('should filter by customerId', async () => {
      mockPrismaService.sale.findMany.mockResolvedValue([]);
      mockPrismaService.sale.count.mockResolvedValue(0);

      await service.findAll({ customerId: 'customer-1' });

      expect(mockPrismaService.sale.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { customerId: 'customer-1' },
        }),
      );
    });

    it('should filter by employeeId', async () => {
      mockPrismaService.sale.findMany.mockResolvedValue([]);
      mockPrismaService.sale.count.mockResolvedValue(0);

      await service.findAll({ employeeId: 'employee-1' });

      expect(mockPrismaService.sale.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { employeeId: 'employee-1' },
        }),
      );
    });

    it('should filter by date range', async () => {
      mockPrismaService.sale.findMany.mockResolvedValue([]);
      mockPrismaService.sale.count.mockResolvedValue(0);

      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-01-31');

      await service.findAll({ startDate, endDate });

      expect(mockPrismaService.sale.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            createdAt: {
              gte: startDate,
              lte: endDate,
            },
          },
        }),
      );
    });

    it('should search by invoice number or names', async () => {
      mockPrismaService.sale.findMany.mockResolvedValue([]);
      mockPrismaService.sale.count.mockResolvedValue(0);

      await service.findAll({ search: 'INV-2024' });

      expect(mockPrismaService.sale.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            OR: expect.arrayContaining([
              { invoiceNumber: { contains: 'INV-2024', mode: 'insensitive' } },
            ]),
          },
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return sale by ID', async () => {
      mockPrismaService.sale.findUnique.mockResolvedValue(mockSale);

      const result = await service.findOne('sale-1');

      expect(result).toEqual(mockSale);
      expect(mockPrismaService.sale.findUnique).toHaveBeenCalledWith({
        where: { id: 'sale-1' },
        include: expect.any(Object),
      });
    });

    it('should throw NotFoundException when sale not found', async () => {
      mockPrismaService.sale.findUnique.mockResolvedValue(null);

      await expect(service.findOne('non-existent')).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findOne('non-existent')).rejects.toThrow(
        'Sale non-existent not found',
      );
    });
  });

  describe('findByInvoiceNumber', () => {
    it('should return sale by invoice number', async () => {
      mockPrismaService.sale.findUnique.mockResolvedValue(mockSale);

      const result = await service.findByInvoiceNumber('INV-2024-0001');

      expect(result).toEqual(mockSale);
    });

    it('should throw NotFoundException when sale not found', async () => {
      mockPrismaService.sale.findUnique.mockResolvedValue(null);

      await expect(
        service.findByInvoiceNumber('NON-EXISTENT'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getTodaySales', () => {
    it('should return today sales with summary', async () => {
      const todaySales = [
        { ...mockSale, totalAmount: { toNumber: () => 330 } },
        { ...mockSale, id: 'sale-2', totalAmount: { toNumber: () => 500 } },
      ];

      mockPrismaService.sale.findMany.mockResolvedValue(todaySales);

      const result = await service.getTodaySales();

      expect(result.sales).toHaveLength(2);
      expect(result.summary).toEqual({
        totalRevenue: 830,
        totalTransactions: 2,
        averageTransaction: 415,
      });
    });

    it('should filter by locationId', async () => {
      mockPrismaService.sale.findMany.mockResolvedValue([]);

      await service.getTodaySales('location-1');

      expect(mockPrismaService.sale.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { locationId: 'location-1' },
        }),
      );
    });

    it('should handle empty sales', async () => {
      mockPrismaService.sale.findMany.mockResolvedValue([]);

      const result = await service.getTodaySales();

      expect(result.sales).toHaveLength(0);
      expect(result.summary).toEqual({
        totalRevenue: 0,
        totalTransactions: 0,
        averageTransaction: 0,
      });
    });
  });

  describe('cancelSale', () => {
    it('should cancel a pending sale', async () => {
      const pendingSale = { ...mockSale, status: 'pending' as const };
      mockPrismaService.sale.findUnique.mockResolvedValueOnce(pendingSale);
      mockPrismaService.sale.findUnique.mockResolvedValueOnce(pendingSale);
      mockPrismaService.inventory.updateMany.mockResolvedValue({});
      mockPrismaService.sale.update.mockResolvedValue({
        ...pendingSale,
        status: 'cancelled',
      });

      const result = await service.cancelSale('sale-1', 'Customer request');

      expect(result.status).toBe('cancelled');
      expect(mockPrismaService.inventory.updateMany).toHaveBeenCalled();
    });

    it('should throw BadRequestException for completed paid sale', async () => {
      mockPrismaService.sale.findUnique.mockResolvedValue(mockSale);

      await expect(service.cancelSale('sale-1')).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.cancelSale('sale-1')).rejects.toThrow(
        'Cannot cancel a completed and paid sale',
      );
    });

    it('should throw BadRequestException for already cancelled sale', async () => {
      const cancelledSale = { ...mockSale, status: 'cancelled' as const };
      mockPrismaService.sale.findUnique.mockResolvedValue(cancelledSale);

      await expect(service.cancelSale('sale-1')).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.cancelSale('sale-1')).rejects.toThrow(
        'Sale is already cancelled',
      );
    });
  });

  describe('updatePaymentStatus', () => {
    it('should update payment status', async () => {
      mockPrismaService.sale.findUnique.mockResolvedValue(mockSale);
      mockPrismaService.sale.update.mockResolvedValue({
        ...mockSale,
        paymentStatus: 'partial',
      });

      const result = await service.updatePaymentStatus('sale-1', 'partial');

      expect(result.paymentStatus).toBe('partial');
    });
  });

  describe('addPayment', () => {
    it('should add payment to sale', async () => {
      mockPrismaService.sale.findUnique.mockResolvedValue(mockSale);
      mockPrismaService.payment.create.mockResolvedValue({});
      mockPrismaService.sale.update.mockResolvedValue({
        ...mockSale,
        paidAmount: 330,
        paymentStatus: 'paid',
      });

      const result = await service.addPayment('sale-1', 330, 'cash');

      expect(result.paymentStatus).toBe('paid');
      expect(mockPrismaService.payment.create).toHaveBeenCalledWith({
        data: {
          saleId: 'sale-1',
          amount: 330,
          method: 'cash',
          reference: undefined,
        },
      });
    });

    it('should set paymentStatus to partial for partial payment', async () => {
      const partialSale = { ...mockSale, paidAmount: 0 };
      mockPrismaService.sale.findUnique.mockResolvedValue(partialSale);
      mockPrismaService.payment.create.mockResolvedValue({});
      mockPrismaService.sale.update.mockResolvedValue({
        ...partialSale,
        paidAmount: 200,
        paymentStatus: 'partial',
      });

      const result = await service.addPayment('sale-1', 200, 'cash');

      expect(result.paymentStatus).toBe('partial');
    });

    it('should throw BadRequestException for overpayment', async () => {
      mockPrismaService.sale.findUnique.mockResolvedValue(mockSale);

      await expect(
        service.addPayment('sale-1', 500, 'cash'),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.addPayment('sale-1', 500, 'cash'),
      ).rejects.toThrow('Payment amount exceeds sale total');
    });
  });

  describe('getSaleReturns', () => {
    it('should return sale returns', async () => {
      const mockReturns = [
        {
          id: 'return-1',
          saleId: 'sale-1',
          returnNumber: 'RET-001',
          items: [],
        },
      ];

      mockPrismaService.saleReturn.findMany.mockResolvedValue(mockReturns);

      const result = await service.getSaleReturns('sale-1');

      expect(result).toEqual(mockReturns);
    });
  });

  describe('generateInvoiceData', () => {
    it('should generate invoice data', async () => {
      mockPrismaService.sale.findUnique.mockResolvedValue(mockSale);

      const result = await service.generateInvoiceData('sale-1');

      expect(result.invoiceNumber).toBe('INV-2024-0001');
      expect(result.total).toBe(330);
      expect(result.items).toHaveLength(1);
    });
  });

  describe('getRecentSales', () => {
    it('should return recent sales', async () => {
      mockPrismaService.sale.findMany.mockResolvedValue([mockSale]);

      const result = await service.getRecentSales(10);

      expect(result).toHaveLength(1);
      expect(mockPrismaService.sale.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 10,
          orderBy: { createdAt: 'desc' },
        }),
      );
    });

    it('should filter by locationId', async () => {
      mockPrismaService.sale.findMany.mockResolvedValue([]);

      await service.getRecentSales(10, 'location-1');

      expect(mockPrismaService.sale.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { locationId: 'location-1' },
        }),
      );
    });
  });

  describe('getStatistics', () => {
    it('should return sales statistics', async () => {
      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-01-31');

      mockPrismaService.sale.count.mockResolvedValue(10);
      mockPrismaService.sale.aggregate.mockResolvedValue({
        _sum: { totalAmount: 5000 },
      });
      mockPrismaService.saleItem.aggregate.mockResolvedValue({
        _sum: { quantity: 50 },
      });
      mockPrismaService.sale.groupBy.mockResolvedValue([]);
      mockPrismaService.saleItem.groupBy.mockResolvedValue([]);

      const result = await service.getStatistics(startDate, endDate);

      expect(result.totalSales).toBe(10);
      expect(result.totalRevenue).toBe(5000);
      expect(result.totalItems).toBe(50);
    });

    it('should filter statistics by locationId', async () => {
      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-01-31');

      mockPrismaService.sale.count.mockResolvedValue(0);
      mockPrismaService.sale.aggregate.mockResolvedValue({ _sum: {} });
      mockPrismaService.saleItem.aggregate.mockResolvedValue({ _sum: {} });
      mockPrismaService.sale.groupBy.mockResolvedValue([]);
      mockPrismaService.saleItem.groupBy.mockResolvedValue([]);

      await service.getStatistics(startDate, endDate, 'location-1');

      expect(mockPrismaService.sale.count).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            locationId: 'location-1',
          }),
        }),
      );
    });
  });
});
