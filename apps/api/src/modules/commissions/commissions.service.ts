import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import {
  CreateCommissionPayoutDto,
  UpdateCommissionPayoutDto,
  CreateCommissionAdvanceDto,
  CommissionQueryDto,
  PayoutStatus,
} from './dto';

@Injectable()
export class CommissionsService {
  private readonly DEFAULT_PAGE = 1;
  private readonly DEFAULT_LIMIT = 20;

  constructor(private prisma: PrismaService) {}

  // ==========================================================================
  // COMMISSION PAYOUTS
  // ==========================================================================

  async findAllPayouts(query: CommissionQueryDto) {
    const {
      page = this.DEFAULT_PAGE,
      limit = this.DEFAULT_LIMIT,
      employeeId,
      status,
      startDate,
      endDate,
    } = query;

    const skip = (page - 1) * limit;
    const where: any = {};

    if (employeeId) {
      where.employeeId = employeeId;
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

    const [payouts, total] = await Promise.all([
      this.prisma.commissionPayout.findMany({
        where,
        skip,
        take: limit,
        include: {
          employee: {
            select: {
              id: true,
              employeeCode: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          commissions: {
            select: {
              id: true,
              amount: true,
              saleId: true,
            },
          },
        },
        orderBy: {
          periodEnd: 'desc',
        },
      }),
      this.prisma.commissionPayout.count({ where }),
    ]);

    return {
      data: payouts,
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

  async findPayoutById(id: string) {
    const payout = await this.prisma.commissionPayout.findUnique({
      where: { id },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            email: true,
            commissionRate: true,
          },
        },
        commissions: {
          include: {
            sale: {
              select: {
                id: true,
                invoiceNumber: true,
                totalAmount: true,
                createdAt: true,
              },
            },
          },
        },
      },
    });

    if (!payout) {
      throw new NotFoundException(`Commission payout with ID "${id}" not found`);
    }

    return payout;
  }

  async findPayoutByNumber(payoutNumber: string) {
    const payout = await this.prisma.commissionPayout.findUnique({
      where: { payoutNumber },
      include: {
        employee: true,
        commissions: true,
      },
    });

    if (!payout) {
      throw new NotFoundException(`Commission payout with number "${payoutNumber}" not found`);
    }

    return payout;
  }

  async createPayout(dto: CreateCommissionPayoutDto) {
    // Verify employee exists
    const employee = await this.prisma.employee.findUnique({
      where: { id: dto.employeeId },
    });

    if (!employee) {
      throw new BadRequestException(`Employee with ID "${dto.employeeId}" not found`);
    }

    // Generate payout number
    const payoutNumber = await this.generatePayoutNumber();

    // Calculate net payout
    const netPayout = dto.totalCommission + (dto.adjustments || 0) - (dto.advanceDeduction || 0);

    return this.prisma.commissionPayout.create({
      data: {
        payoutNumber,
        employeeId: dto.employeeId,
        periodStart: new Date(dto.periodStart),
        periodEnd: new Date(dto.periodEnd),
        totalCommission: dto.totalCommission,
        adjustments: dto.adjustments || 0,
        advanceDeduction: dto.advanceDeduction || 0,
        netPayout,
        payoutMethod: dto.payoutMethod,
        payoutReference: dto.payoutReference,
        status: PayoutStatus.PENDING,
        notes: dto.notes,
      },
      include: {
        employee: true,
      },
    });
  }

  async updatePayout(id: string, dto: UpdateCommissionPayoutDto) {
    const existing = await this.prisma.commissionPayout.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Commission payout with ID "${id}" not found`);
    }

    // Calculate net payout if amounts changed
    const totalCommission = (dto as any).totalCommission ?? existing.totalCommission;
    const adjustments = dto.adjustments ?? existing.adjustments;
    const advanceDeduction = dto.advanceDeduction ?? existing.advanceDeduction;
    const netPayout = Number(totalCommission) + Number(adjustments) - Number(advanceDeduction);

    return this.prisma.commissionPayout.update({
      where: { id },
      data: {
        ...dto,
        netPayout,
      },
      include: {
        employee: true,
      },
    });
  }

  async approvePayout(id: string, userId?: string) {
    const payout = await this.prisma.commissionPayout.findUnique({
      where: { id },
    });

    if (!payout) {
      throw new NotFoundException(`Commission payout with ID "${id}" not found`);
    }

    if (payout.status !== PayoutStatus.PENDING) {
      throw new BadRequestException('Only pending payouts can be approved');
    }

    return this.prisma.commissionPayout.update({
      where: { id },
      data: {
        status: PayoutStatus.APPROVED,
        approvedAt: new Date(),
        approvedBy: userId || 'system',
      },
      include: {
        employee: true,
      },
    });
  }

  async processPayout(id: string, userId?: string) {
    const payout = await this.prisma.commissionPayout.findUnique({
      where: { id },
    });

    if (!payout) {
      throw new NotFoundException(`Commission payout with ID "${id}" not found`);
    }

    if (payout.status !== PayoutStatus.APPROVED) {
      throw new BadRequestException('Only approved payouts can be processed');
    }

    return this.prisma.commissionPayout.update({
      where: { id },
      data: {
        status: PayoutStatus.PROCESSED,
        payoutDate: new Date(),
        processedBy: userId || 'system',
      },
      include: {
        employee: true,
      },
    });
  }

  async cancelPayout(id: string, reason?: string) {
    const payout = await this.prisma.commissionPayout.findUnique({
      where: { id },
    });

    if (!payout) {
      throw new NotFoundException(`Commission payout with ID "${id}" not found`);
    }

    if (payout.status === PayoutStatus.PROCESSED) {
      throw new BadRequestException('Cannot process a processed payout');
    }

    return this.prisma.commissionPayout.update({
      where: { id },
      data: {
        status: PayoutStatus.CANCELLED,
        notes: reason ? `${payout.notes || ''}\nCancellation: ${reason}` : payout.notes,
      },
      include: {
        employee: true,
      },
    });
  }

  async deletePayout(id: string) {
    const payout = await this.prisma.commissionPayout.findUnique({
      where: { id },
    });

    if (!payout) {
      throw new NotFoundException(`Commission payout with ID "${id}" not found`);
    }

    if (payout.status === PayoutStatus.PROCESSED) {
      throw new BadRequestException('Cannot delete a processed payout');
    }

    return this.prisma.commissionPayout.delete({
      where: { id },
    });
  }

  // ==========================================================================
  // COMMISSION ADVANCES
  // ==========================================================================

  async findAllAdvances(employeeId?: string) {
    const where: any = {};
    if (employeeId) {
      where.employeeId = employeeId;
    }

    return this.prisma.commissionAdvance.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        requestDate: 'desc',
      },
    });
  }

  async findAdvanceById(id: string) {
    const advance = await this.prisma.commissionAdvance.findUnique({
      where: { id },
      include: {
        employee: true,
      },
    });

    if (!advance) {
      throw new NotFoundException(`Commission advance with ID "${id}" not found`);
    }

    return advance;
  }

  async createAdvance(dto: CreateCommissionAdvanceDto) {
    // Verify employee exists
    const employee = await this.prisma.employee.findUnique({
      where: { id: dto.employeeId },
    });

    if (!employee) {
      throw new BadRequestException(`Employee with ID "${dto.employeeId}" not found`);
    }

    return this.prisma.commissionAdvance.create({
      data: {
        employeeId: dto.employeeId,
        amount: dto.amount,
        reason: dto.reason,
        notes: dto.notes,
        status: 'requested',
      },
      include: {
        employee: true,
      },
    });
  }

  async approveAdvance(id: string, userId?: string) {
    const advance = await this.prisma.commissionAdvance.findUnique({
      where: { id },
    });

    if (!advance) {
      throw new NotFoundException(`Commission advance with ID "${id}" not found`);
    }

    if (advance.status !== 'requested') {
      throw new BadRequestException('Only requested advances can be approved');
    }

    return this.prisma.commissionAdvance.update({
      where: { id },
      data: {
        status: 'approved',
        approvedDate: new Date(),
        approvedBy: userId || 'system',
      },
      include: {
        employee: true,
      },
    });
  }

  async rejectAdvance(id: string, reason?: string) {
    const advance = await this.prisma.commissionAdvance.findUnique({
      where: { id },
    });

    if (!advance) {
      throw new NotFoundException(`Commission advance with ID "${id}" not found`);
    }

    return this.prisma.commissionAdvance.update({
      where: { id },
      data: {
        status: 'rejected',
        notes: reason ? `${advance.notes || ''}\nRejection: ${reason}` : advance.notes,
      },
      include: {
        employee: true,
      },
    });
  }

  async deductAdvanceFromPayout(advanceId: string, payoutId: string) {
    const advance = await this.prisma.commissionAdvance.findUnique({
      where: { id: advanceId },
    });

    if (!advance) {
      throw new NotFoundException(`Commission advance with ID "${advanceId}" not found`);
    }

    const payout = await this.prisma.commissionPayout.findUnique({
      where: { id: payoutId },
    });

    if (!payout) {
      throw new NotFoundException(`Commission payout with ID "${payoutId}" not found`);
    }

    if (payout.employeeId !== advance.employeeId) {
      throw new BadRequestException('Advance and payout must belong to the same employee');
    }

    // Update advance
    await this.prisma.commissionAdvance.update({
      where: { id: advanceId },
      data: {
        status: 'deducted',
        deductedFrom: payoutId,
        deductedAt: new Date(),
      },
    });

    // Update payout with deduction
    const newAdvanceDeduction = Number(payout.advanceDeduction) + Number(advance.amount);
    const newNetPayout = Number(payout.totalCommission) + Number(payout.adjustments) - newAdvanceDeduction;

    return this.prisma.commissionPayout.update({
      where: { id: payoutId },
      data: {
        advanceDeduction: newAdvanceDeduction,
        netPayout: newNetPayout,
      },
      include: {
        employee: true,
      },
    });
  }

  // ==========================================================================
  // COMMISSION CALCULATION
  // ==========================================================================

  async calculateCommission(employeeId: string, periodStart: string, periodEnd: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID "${employeeId}" not found`);
    }

    const commissionRate = Number(employee.commissionRate) || 0;

    // Get employee's sales in period
    const sales = await this.prisma.sale.findMany({
      where: {
        employeeId,
        createdAt: {
          gte: new Date(periodStart),
          lte: new Date(periodEnd),
        },
        status: 'completed',
      },
      select: {
        id: true,
        totalAmount: true,
      },
    });

    const totalSales = sales.reduce((sum, sale) => sum + Number(sale.totalAmount), 0);
    const totalCommission = totalSales * (commissionRate / 100);

    // Get pending advances
    const pendingAdvances = await this.prisma.commissionAdvance.findMany({
      where: {
        employeeId,
        status: 'approved',
      },
    });

    const totalAdvances = pendingAdvances.reduce((sum, advance) => sum + Number(advance.amount), 0);

    return {
      employee: {
        id: employee.id,
        name: `${employee.firstName} ${employee.lastName}`,
        commissionRate,
      },
      period: {
        start: periodStart,
        end: periodEnd,
      },
      sales: {
        count: sales.length,
        total: totalSales,
      },
      commission: {
        gross: totalCommission,
        advances: totalAdvances,
        net: totalCommission - totalAdvances,
      },
      salesDetails: sales,
    };
  }

  async getPendingCommissions(employeeId?: string) {
    const where: any = {
      isPaid: false,
    };

    if (employeeId) {
      where.employeeId = employeeId;
    }

    return this.prisma.commission.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
          },
        },
        sale: {
          select: {
            id: true,
            invoiceNumber: true,
            totalAmount: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getStatistics() {
    const [totalPayouts, pendingPayouts, totalAdvances, pendingCommissions] = await Promise.all([
      this.prisma.commissionPayout.aggregate({
        _sum: { netPayout: true },
        _count: true,
      }),
      this.prisma.commissionPayout.aggregate({
        _sum: { netPayout: true },
        _count: true,
        where: { status: PayoutStatus.PENDING },
      }),
      this.prisma.commissionAdvance.aggregate({
        _sum: { amount: true },
        _count: true,
        where: { status: 'approved' },
      }),
      this.prisma.commission.count({
        where: { isPaid: false },
      }),
    ]);

    return {
      totalPayouts: totalPayouts._sum.netPayout || 0,
      totalPayoutsCount: totalPayouts._count,
      pendingPayouts: pendingPayouts._sum.netPayout || 0,
      pendingPayoutsCount: pendingPayouts._count,
      totalAdvances: totalAdvances._sum.amount || 0,
      totalAdvancesCount: totalAdvances._count,
      pendingCommissionsCount: pendingCommissions,
    };
  }

  private async generatePayoutNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');

    const lastPayout = await this.prisma.commissionPayout.findFirst({
      where: {
        payoutNumber: {
          startsWith: `COMM-${year}-${month}-`,
        },
      },
      orderBy: {
        payoutNumber: 'desc',
      },
    });

    let sequence = 1;
    if (lastPayout) {
      const parts = lastPayout.payoutNumber.split('-');
      const lastSeq = parseInt(parts[parts.length - 1], 10);
      sequence = lastSeq + 1;
    }

    return `COMM-${year}-${month}-${String(sequence).padStart(4, '0')}`;
  }
}
