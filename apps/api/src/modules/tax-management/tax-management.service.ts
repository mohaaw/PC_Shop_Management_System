import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import {
  CreateTaxRateDto,
  UpdateTaxRateDto,
  CreateTaxExemptionDto,
  UpdateTaxExemptionDto,
  CreateTaxReportDto,
  TaxReportQueryDto,
} from './dto';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class TaxManagementService {
  private readonly DEFAULT_PAGE = 1;
  private readonly DEFAULT_LIMIT = 20;

  constructor(private prisma: PrismaService) {}

  // ==========================================================================
  // TAX RATES
  // ==========================================================================

  async findAllTaxRates() {
    return this.prisma.taxRate.findMany({
      orderBy: {
        name: 'asc',
      },
    });
  }

  async findTaxRateById(id: string) {
    const taxRate = await this.prisma.taxRate.findUnique({
      where: { id },
    });

    if (!taxRate) {
      throw new NotFoundException(`Tax rate with ID "${id}" not found`);
    }

    return taxRate;
  }

  async createTaxRate(dto: CreateTaxRateDto) {
    // Check for duplicate code
    const existing = await this.prisma.taxRate.findUnique({
      where: { code: dto.code },
    });

    if (existing) {
      throw new BadRequestException(`Tax rate with code "${dto.code}" already exists`);
    }

    return this.prisma.taxRate.create({
      data: {
        name: dto.name,
        code: dto.code,
        rate: dto.rate,
        type: dto.type || 'percentage',
        fixedAmount: dto.fixedAmount,
        applicableTo: dto.applicableTo || 'all',
        categoryId: dto.categoryId,
        productId: dto.productId,
        region: dto.region,
        effectiveFrom: dto.effectiveFrom ? new Date(dto.effectiveFrom) : new Date(),
        effectiveUntil: dto.effectiveUntil ? new Date(dto.effectiveUntil) : null,
      },
    });
  }

  async updateTaxRate(id: string, dto: UpdateTaxRateDto) {
    const existing = await this.prisma.taxRate.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Tax rate with ID "${id}" not found`);
    }

    return this.prisma.taxRate.update({
      where: { id },
      data: dto,
    });
  }

  async deleteTaxRate(id: string) {
    const existing = await this.prisma.taxRate.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Tax rate with ID "${id}" not found`);
    }

    return this.prisma.taxRate.delete({
      where: { id },
    });
  }

  async getActiveTaxRates() {
    return this.prisma.taxRate.findMany({
      where: {
        isActive: true,
        OR: [
          { effectiveUntil: null },
          { effectiveUntil: { gte: new Date() } },
        ],
      },
      orderBy: {
        rate: 'asc',
      },
    });
  }

  // ==========================================================================
  // TAX EXEMPTIONS
  // ==========================================================================

  async findAllTaxExemptions() {
    return this.prisma.taxExemption.findMany({
      include: {
        customer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: {
        validUntil: 'desc',
      },
    });
  }

  async findTaxExemptionById(id: string) {
    const exemption = await this.prisma.taxExemption.findUnique({
      where: { id },
      include: {
        customer: true,
      },
    });

    if (!exemption) {
      throw new NotFoundException(`Tax exemption with ID "${id}" not found`);
    }

    return exemption;
  }

  async findTaxExemptionByCustomer(customerId: string) {
    return this.prisma.taxExemption.findMany({
      where: {
        customerId,
        isActive: true,
        validUntil: {
          gte: new Date(),
        },
      },
      include: {
        customer: true,
      },
    });
  }

  async createTaxExemption(dto: CreateTaxExemptionDto) {
    // Verify customer exists
    const customer = await this.prisma.customer.findUnique({
      where: { id: dto.customerId },
    });

    if (!customer) {
      throw new BadRequestException(`Customer with ID "${dto.customerId}" not found`);
    }

    // Check for duplicate certificate number
    const existing = await this.prisma.taxExemption.findFirst({
      where: { certificateNumber: dto.certificateNumber },
    });

    if (existing) {
      throw new BadRequestException(`Tax exemption with certificate "${dto.certificateNumber}" already exists`);
    }

    return this.prisma.taxExemption.create({
      data: {
        customerId: dto.customerId,
        certificateNumber: dto.certificateNumber,
        exemptionType: dto.exemptionType,
        validFrom: new Date(dto.validFrom),
        validUntil: new Date(dto.validUntil),
        documentUrl: dto.documentUrl,
      },
      include: {
        customer: true,
      },
    });
  }

  async updateTaxExemption(id: string, dto: UpdateTaxExemptionDto) {
    const existing = await this.prisma.taxExemption.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Tax exemption with ID "${id}" not found`);
    }

    return this.prisma.taxExemption.update({
      where: { id },
      data: dto,
      include: {
        customer: true,
      },
    });
  }

  async deleteTaxExemption(id: string) {
    const existing = await this.prisma.taxExemption.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Tax exemption with ID "${id}" not found`);
    }

    return this.prisma.taxExemption.delete({
      where: { id },
    });
  }

  // ==========================================================================
  // TAX REPORTS
  // ==========================================================================

  async findAllTaxReports(query: TaxReportQueryDto) {
    const {
      page = this.DEFAULT_PAGE,
      limit = this.DEFAULT_LIMIT,
      period,
      status,
      startDate,
      endDate,
    } = query;

    const skip = (page - 1) * limit;
    const where: any = {};

    if (period) {
      where.period = period;
    }

    if (status) {
      where.status = status;
    }

    if (startDate || endDate) {
      where.periodStart = {};
      if (startDate) {
        where.periodStart.gte = new Date(startDate);
      }
      if (endDate) {
        where.periodEnd.lte = new Date(endDate);
      }
    }

    const [reports, total] = await Promise.all([
      this.prisma.taxReport.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          periodStart: 'desc',
        },
      }),
      this.prisma.taxReport.count({ where }),
    ]);

    return {
      data: reports,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    };
  }

  async findTaxReportById(id: string) {
    const report = await this.prisma.taxReport.findUnique({
      where: { id },
    });

    if (!report) {
      throw new NotFoundException(`Tax report with ID "${id}" not found`);
    }

    return report;
  }

  async findTaxReportByNumber(reportNumber: string) {
    const report = await this.prisma.taxReport.findUnique({
      where: { reportNumber },
    });

    if (!report) {
      throw new NotFoundException(`Tax report with number "${reportNumber}" not found`);
    }

    return report;
  }

  async createTaxReport(dto: CreateTaxReportDto) {
    // Generate report number
    const reportNumber = await this.generateReportNumber();

    return this.prisma.taxReport.create({
      data: {
        reportNumber,
        period: dto.period,
        periodStart: new Date(dto.periodStart),
        periodEnd: new Date(dto.periodEnd),
        generatedAt: new Date(),
        generatedBy: dto.generatedBy,
        totalSales: dto.totalSales,
        taxableSales: dto.taxableSales,
        nonTaxableSales: dto.nonTaxableSales,
        taxCollected: dto.taxCollected,
        taxByRate: dto.taxByRate || '{}',
        exemptSales: dto.exemptSales,
        status: 'draft',
        notes: dto.notes,
      },
    });
  }

  async updateTaxReport(id: string, data: any) {
    const existing = await this.prisma.taxReport.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Tax report with ID "${id}" not found`);
    }

    return this.prisma.taxReport.update({
      where: { id },
      data,
    });
  }

  async finalizeTaxReport(id: string) {
    const report = await this.prisma.taxReport.findUnique({
      where: { id },
    });

    if (!report) {
      throw new NotFoundException(`Tax report with ID "${id}" not found`);
    }

    return this.prisma.taxReport.update({
      where: { id },
      data: {
        status: 'finalized',
      },
    });
  }

  async fileTaxReport(id: string) {
    const report = await this.prisma.taxReport.findUnique({
      where: { id },
    });

    if (!report) {
      throw new NotFoundException(`Tax report with ID "${id}" not found`);
    }

    return this.prisma.taxReport.update({
      where: { id },
      data: {
        status: 'filed',
        filedAt: new Date(),
      },
    });
  }

  async deleteTaxReport(id: string) {
    const report = await this.prisma.taxReport.findUnique({
      where: { id },
    });

    if (!report) {
      throw new NotFoundException(`Tax report with ID "${id}" not found`);
    }

    if (report.status === 'filed') {
      throw new BadRequestException('Cannot delete a filed tax report');
    }

    return this.prisma.taxReport.delete({
      where: { id },
    });
  }

  // ==========================================================================
  // TAX CALCULATION
  // ==========================================================================

  async calculateTax(amount: number, taxRateCode?: string, customerId?: string) {
    let taxRate = 0;

    // Check if customer has tax exemption
    if (customerId) {
      const exemptions = await this.findTaxExemptionByCustomer(customerId);
      if (exemptions.length > 0) {
        return {
          amount,
          taxRate: 0,
          taxAmount: 0,
          total: amount,
          exempt: true,
          exemptionCertificate: exemptions[0].certificateNumber,
        };
      }
    }

    // Get tax rate by code or default
    if (taxRateCode) {
      const rate = await this.prisma.taxRate.findUnique({
        where: { code: taxRateCode },
      });

      if (rate && rate.isActive) {
        taxRate = Number(rate.rate);
      }
    } else {
      // Get default tax rate
      const defaultRate = await this.prisma.taxRate.findFirst({
        where: {
          isActive: true,
          applicableTo: 'all',
        },
      });

      if (defaultRate) {
        taxRate = Number(defaultRate.rate);
      }
    }

    const taxAmount = amount * (taxRate / 100);
    const total = amount + taxAmount;

    return {
      amount,
      taxRate,
      taxAmount,
      total,
      exempt: false,
    };
  }

  async generateReportData(periodStart: string, periodEnd: string) {
    const start = new Date(periodStart);
    const end = new Date(periodEnd);

    // Get all sales in period
    const sales = await this.prisma.sale.findMany({
      where: {
        createdAt: {
          gte: start,
          lte: end,
        },
      },
      select: {
        totalAmount: true,
        taxAmount: true,
        customer: {
          select: {
            id: true,
          },
        },
      },
    });

    const totalSales = sales.reduce((sum, sale) => sum + Number(sale.totalAmount), 0);
    const taxCollected = sales.reduce((sum, sale) => sum + Number(sale.taxAmount), 0);

    // Get exempt sales
    const exemptCustomerIds = (
      await this.prisma.taxExemption.findMany({
        where: {
          isActive: true,
          validUntil: {
            gte: start,
          },
        },
        select: {
          customerId: true,
        },
      })
    ).map((e) => e.customerId);

    const exemptSales = sales
      .filter((s) => s.customer && exemptCustomerIds.includes(s.customer.id))
      .reduce((sum, sale) => sum + Number(sale.totalAmount), 0);

    const taxableSales = totalSales - exemptSales;
    const nonTaxableSales = 0; // Could be calculated based on product categories

    // Group tax by rate
    const taxByRate = {};

    return {
      totalSales,
      taxableSales,
      nonTaxableSales,
      taxCollected,
      exemptSales,
      taxByRate: JSON.stringify(taxByRate),
      salesCount: sales.length,
    };
  }

  private async generateReportNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');

    const lastReport = await this.prisma.taxReport.findFirst({
      where: {
        reportNumber: {
          startsWith: `TAX-${year}-${month}-`,
        },
      },
      orderBy: {
        reportNumber: 'desc',
      },
    });

    let sequence = 1;
    if (lastReport) {
      const parts = lastReport.reportNumber.split('-');
      const lastSeq = parseInt(parts[parts.length - 1], 10);
      sequence = lastSeq + 1;
    }

    return `TAX-${year}-${month}-${String(sequence).padStart(4, '0')}`;
  }
}
