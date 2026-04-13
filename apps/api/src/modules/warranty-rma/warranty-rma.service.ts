import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import {
  CreateWarrantyClaimDto,
  UpdateWarrantyClaimDto,
  UpdateWarrantyStatusDto,
  ApproveWarrantyClaimDto,
  RejectWarrantyClaimDto,
  InspectWarrantyClaimDto,
  AddWarrantyPartUsedDto,
  AddWarrantyLaborDto,
  ResolveWarrantyClaimDto,
  WarrantyQueryDto,
  CreateRMARequestDto,
  UpdateRMARequestDto,
  UpdateRMAStatusDto,
  ApproveRMARequestDto,
  RejectRMARequestDto,
  ReceiveRMARequestDto,
  ProcessRMARequestDto,
  RMAQueryDto,
} from './dto';

@Injectable()
export class WarrantyRMAService {
  constructor(private prisma: PrismaService) {}

  // Generate unique claim number
  private async generateClaimNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');

    const lastClaim = await this.prisma.warrantyClaim.findFirst({
      orderBy: { createdAt: 'desc' },
      select: { claimNumber: true },
    });

    let seq = 1;
    if (lastClaim) {
      const match = lastClaim.claimNumber.match(/WC-(\d{4})(\d{2})-(\d{4})/);
      if (match && match[1] === year && match[2] === month) {
        seq = parseInt(match[3]) + 1;
      }
    }

    return `WC-${year}${month}-${seq.toString().padStart(4, '0')}`;
  }

  // Generate unique RMA number
  private async generateRMANumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');

    const lastRMA = await this.prisma.rMARequest.findFirst({
      orderBy: { createdAt: 'desc' },
      select: { rmaNumber: true },
    });

    let seq = 1;
    if (lastRMA) {
      const match = lastRMA.rmaNumber.match(/RMA-(\d{4})(\d{2})-(\d{4})/);
      if (match && match[1] === year && match[2] === month) {
        seq = parseInt(match[3]) + 1;
      }
    }

    return `RMA-${year}${month}-${seq.toString().padStart(4, '0')}`;
  }

  // Calculate fraud score
  private calculateFraudScore(claim: any, customerClaims: number): number {
    let score = 0;

    // Multiple claims from same customer
    if (customerClaims > 2) {
      score += 20;
    }
    if (customerClaims > 5) {
      score += 30;
    }

    // High refund amount
    if (claim.refundAmount && claim.refundAmount > 1000) {
      score += 15;
    }

    // Claim soon after purchase
    if (claim.daysSincePurchase && claim.daysSincePurchase < 7) {
      score += 10;
    }

    // Expensive product
    if (claim.product && claim.product.sellingPrice > 2000) {
      score += 10;
    }

    return Math.min(score, 100);
  }

  // ========== WARRANTY CLAIMS ==========

  async findAllWarrantyClaims(query: WarrantyQueryDto) {
    const {
      status,
      customerId,
      claimType,
      dateFrom,
      dateTo,
      search,
      isFraudulent,
      page = 1,
      limit = 20,
    } = query;

    const where: any = {};

    if (status && status !== 'all') {
      where.status = status;
    }
    if (customerId) {
      where.customerId = customerId;
    }
    if (claimType && claimType !== 'all') {
      where.claimType = claimType;
    }
    if (isFraudulent !== undefined) {
      where.isFraudulent = isFraudulent;
    }
    if (dateFrom || dateTo) {
      where.claimDate = {};
      if (dateFrom) where.claimDate.gte = new Date(dateFrom);
      if (dateTo) where.claimDate.lte = new Date(dateTo);
    }
    if (search) {
      where.OR = [
        { claimNumber: { contains: search, mode: 'insensitive' } },
        { issue: { contains: search, mode: 'insensitive' } },
        { customer: { firstName: { contains: search, mode: 'insensitive' } } },
        { customer: { lastName: { contains: search, mode: 'insensitive' } } },
        { product: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.warrantyClaim.count({ where }),
      this.prisma.warrantyClaim.findMany({
        where,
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
          product: {
            select: {
              id: true,
              name: true,
              sku: true,
              sellingPrice: true,
            },
          },
          serialNumber: {
            select: {
              serialNumber: true,
              soldAt: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getWarrantyDashboard() {
    const [total, open, underReview, approved, inProgress, resolved, fraudulent] =
      await Promise.all([
        this.prisma.warrantyClaim.count(),
        this.prisma.warrantyClaim.count({ where: { status: 'open' } }),
        this.prisma.warrantyClaim.count({ where: { status: 'under_review' } }),
        this.prisma.warrantyClaim.count({ where: { status: 'approved' } }),
        this.prisma.warrantyClaim.count({ where: { status: 'in_progress' } }),
        this.prisma.warrantyClaim.count({ where: { status: 'resolved' } }),
        this.prisma.warrantyClaim.count({ where: { isFraudulent: true } }),
      ]);

    // Get total refunds this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const refundsThisMonth = await this.prisma.warrantyClaim.aggregate({
      where: {
        resolvedDate: { gte: startOfMonth },
        status: 'resolved',
      },
      _sum: { refundAmount: true, totalCost: true },
    });

    return {
      total,
      open,
      underReview,
      approved,
      inProgress,
      resolved,
      fraudulent,
      refundsThisMonth: Number(refundsThisMonth._sum.refundAmount) || 0,
      totalCostThisMonth: Number(refundsThisMonth._sum.totalCost) || 0,
    };
  }

  async findOneWarrantyClaim(id: string) {
    const claim = await this.prisma.warrantyClaim.findUnique({
      where: { id },
      include: {
        customer: true,
        product: true,
        serialNumber: true,
        WarrantyPartUsed: {
          include: {
            product: true,
          },
        },
        WarrantyLabor: true,
        WarrantyStatusHistory: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!claim) {
      throw new NotFoundException(`Warranty claim ${id} not found`);
    }

    return claim;
  }

  async createWarrantyClaim(dto: CreateWarrantyClaimDto) {
    const claimNumber = await this.generateClaimNumber();

    // Get serial number and sale info
    const serialNumber = await this.prisma.serialNumber.findUnique({
      where: { id: dto.serialNumberId },
      include: {
        product: true,
      },
    });

    if (!serialNumber) {
      throw new NotFoundException('Serial number not found');
    }

    // Calculate warranty dates
    const soldAt = serialNumber.soldAt || new Date();
    const warrantyStart = soldAt;
    const warrantyEnd = new Date(soldAt);
    warrantyEnd.setMonth(warrantyEnd.getMonth() + (serialNumber.product?.warrantyMonths || 12));

    const isWithinWarranty = new Date() <= warrantyEnd;
    const daysSincePurchase = Math.floor(
      (new Date().getTime() - soldAt.getTime()) / (1000 * 60 * 60 * 24),
    );

    // Check for prior claims
    const priorClaims = await this.prisma.warrantyClaim.count({
      where: {
        serialNumberId: dto.serialNumberId,
      },
    });

    const claim = await this.prisma.warrantyClaim.create({
      data: {
        ...dto,
        claimNumber,
        status: 'open',
        purchaseDate: soldAt,
        warrantyStart,
        warrantyEnd,
        daysSincePurchase,
        isWithinWarranty,
        priorClaims,
        warrantySource: serialNumber.product?.warrantyMonths ? 'manufacturer' : 'store',
      },
      include: {
        customer: true,
        product: true,
      },
    });

    // Calculate fraud score
    const customerTotalClaims = await this.prisma.warrantyClaim.count({
      where: { customerId: dto.customerId },
    });

    const fraudScore = this.calculateFraudScore(claim, customerTotalClaims);

    if (fraudScore > 50) {
      await this.prisma.warrantyClaim.update({
        where: { id: claim.id },
        data: {
          fraudScore,
          status: 'under_review',
        },
      });
    }

    // Create status history
    await this.prisma.warrantyStatusHistory.create({
      data: {
        warrantyId: claim.id,
        toStatus: 'open',
        changedBy: 'system',
        changedByRole: 'system',
        notes: 'Warranty claim created',
      },
    });

    return claim;
  }

  async updateWarrantyClaim(id: string, dto: UpdateWarrantyClaimDto) {
    const claim = await this.findOneWarrantyClaim(id);
    if (!claim) {
      throw new NotFoundException(`Warranty claim ${id} not found`);
    }

    return this.prisma.warrantyClaim.update({
      where: { id },
      data: dto,
    });
  }

  async updateWarrantyStatus(id: string, dto: UpdateWarrantyStatusDto) {
    const claim = await this.findOneWarrantyClaim(id);
    if (!claim) {
      throw new NotFoundException(`Warranty claim ${id} not found`);
    }

    const oldStatus = claim.status;
    const newStatus = dto.status;

    const updated = await this.prisma.warrantyClaim.update({
      where: { id },
      data: {
        status: newStatus,
        ...(newStatus === 'resolved' && { resolvedDate: new Date() }),
      },
    });

    // Create status history
    await this.prisma.warrantyStatusHistory.create({
      data: {
        warrantyId: id,
        fromStatus: oldStatus,
        toStatus: newStatus,
        changedBy: 'system',
        changedByRole: 'system',
        notes: dto.notes,
        customerNotified: dto.customerNotified || false,
      },
    });

    return updated;
  }

  async approveWarrantyClaim(id: string, dto: ApproveWarrantyClaimDto) {
    const claim = await this.findOneWarrantyClaim(id);
    if (!claim) {
      throw new NotFoundException(`Warranty claim ${id} not found`);
    }

    return this.prisma.warrantyClaim.update({
      where: { id },
      data: {
        status: 'approved',
        approvedBy: dto.approvedBy,
        approvedAt: new Date(),
        approvalNotes: dto.approvalNotes,
        refundAmount: dto.refundAmount,
        replacementProductId: dto.replacementProductId,
      },
    });
  }

  async rejectWarrantyClaim(id: string, dto: RejectWarrantyClaimDto) {
    const claim = await this.findOneWarrantyClaim(id);
    if (!claim) {
      throw new NotFoundException(`Warranty claim ${id} not found`);
    }

    return this.prisma.warrantyClaim.update({
      where: { id },
      data: {
        status: 'rejected',
        resolvedDate: new Date(),
        resolution: `Rejected: ${dto.rejectionReason}`,
      },
    });
  }

  async inspectWarrantyClaim(id: string, dto: InspectWarrantyClaimDto) {
    const claim = await this.findOneWarrantyClaim(id);
    if (!claim) {
      throw new NotFoundException(`Warranty claim ${id} not found`);
    }

    const fraudFlags = dto.fraudFlags ? JSON.parse(dto.fraudFlags) : [];

    return this.prisma.warrantyClaim.update({
      where: { id },
      data: {
        inspectedBy: dto.inspectedBy,
        inspectedAt: new Date(),
        inspectionNotes: dto.inspectionNotes,
        isFraudulent: dto.isFraudulent || false,
        fraudFlags: dto.fraudFlags,
        fraudReviewBy: dto.isFraudulent ? dto.inspectedBy : null,
        fraudReviewAt: new Date(),
        status: dto.isFraudulent ? 'rejected' : claim.status,
      },
    });
  }

  async addWarrantyPartUsed(id: string, dto: AddWarrantyPartUsedDto) {
    const claim = await this.findOneWarrantyClaim(id);
    if (!claim) {
      throw new NotFoundException(`Warranty claim ${id} not found`);
    }

    const partUsed = await this.prisma.warrantyPartUsed.create({
      data: {
        ...dto,
        warrantyId: id,
        totalPrice: dto.quantity * dto.unitPrice,
      },
      include: {
        product: true,
      },
    });

    // Update claim total cost
    const parts = await this.prisma.warrantyPartUsed.findMany({
      where: { warrantyId: id },
      select: { totalPrice: true },
    });

    const labor = await this.prisma.warrantyLabor.findMany({
      where: { warrantyId: id },
      select: { totalCost: true },
    });

    const totalParts = parts.reduce((sum, p) => sum + Number(p.totalPrice), 0);
    const totalLabor = labor.reduce((sum, l) => sum + Number(l.totalCost), 0);

    await this.prisma.warrantyClaim.update({
      where: { id },
      data: {
        partsCost: totalParts,
        laborCost: totalLabor,
        totalCost: totalParts + totalLabor,
      },
    });

    return partUsed;
  }

  async addWarrantyLabor(id: string, dto: AddWarrantyLaborDto) {
    const claim = await this.findOneWarrantyClaim(id);
    if (!claim) {
      throw new NotFoundException(`Warranty claim ${id} not found`);
    }

    const totalCost = (dto.timeSpent / 60) * dto.rate;

    const labor = await this.prisma.warrantyLabor.create({
      data: {
        ...dto,
        warrantyId: id,
        totalCost,
      },
    });

    // Update claim total cost
    const parts = await this.prisma.warrantyPartUsed.findMany({
      where: { warrantyId: id },
      select: { totalPrice: true },
    });

    const laborRecords = await this.prisma.warrantyLabor.findMany({
      where: { warrantyId: id },
      select: { totalCost: true },
    });

    const totalParts = parts.reduce((sum, p) => sum + Number(p.totalPrice), 0);
    const totalLabor = laborRecords.reduce((sum, l) => sum + Number(l.totalCost), 0);

    await this.prisma.warrantyClaim.update({
      where: { id },
      data: {
        partsCost: totalParts,
        laborCost: totalLabor,
        totalCost: totalParts + totalLabor,
      },
    });

    return labor;
  }

  async resolveWarrantyClaim(id: string, dto: ResolveWarrantyClaimDto) {
    const claim = await this.findOneWarrantyClaim(id);
    if (!claim) {
      throw new NotFoundException(`Warranty claim ${id} not found`);
    }

    return this.prisma.warrantyClaim.update({
      where: { id },
      data: {
        status: 'resolved',
        resolvedDate: new Date(),
        resolution: dto.resolution,
        refundAmount: dto.refundAmount,
        replacementSaleId: dto.replacementSaleId,
        notes: dto.notes,
      },
    });
  }

  async deleteWarrantyClaim(id: string) {
    const claim = await this.findOneWarrantyClaim(id);
    if (!claim) {
      throw new NotFoundException(`Warranty claim ${id} not found`);
    }

    if (!['open', 'rejected', 'cancelled'].includes(claim.status)) {
      throw new BadRequestException('Cannot delete warranty claim that is in progress');
    }

    return this.prisma.warrantyClaim.delete({
      where: { id },
    });
  }

  // ========== RMA REQUESTS ==========

  async findAllRMARequests(query: RMAQueryDto) {
    const { status, customerId, type, dateFrom, dateTo, search, page = 1, limit = 20 } = query;

    const where: any = {};

    if (status && status !== 'all') {
      where.status = status;
    }
    if (customerId) {
      where.customerId = customerId;
    }
    if (type && type !== 'all') {
      where.type = type;
    }
    if (dateFrom || dateTo) {
      where.requestedDate = {};
      if (dateFrom) where.requestedDate.gte = new Date(dateFrom);
      if (dateTo) where.requestedDate.lte = new Date(dateTo);
    }
    if (search) {
      where.OR = [
        { rmaNumber: { contains: search, mode: 'insensitive' } },
        { reason: { contains: search, mode: 'insensitive' } },
        { customer: { firstName: { contains: search, mode: 'insensitive' } } },
        { customer: { lastName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.rMARequest.count({ where }),
      this.prisma.rMARequest.findMany({
        where,
        include: {
          customer: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
            },
          },
          sale: {
            select: {
              invoiceNumber: true,
              totalAmount: true,
            },
          },
          items: {
            include: {
              product: {
                select: { id: true, name: true, sku: true },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getRMADashboard() {
    const [total, requested, pendingReview, approved, received, processed, completed] =
      await Promise.all([
        this.prisma.rMARequest.count(),
        this.prisma.rMARequest.count({ where: { status: 'requested' } }),
        this.prisma.rMARequest.count({ where: { status: 'pending_review' } }),
        this.prisma.rMARequest.count({ where: { status: 'approved' } }),
        this.prisma.rMARequest.count({ where: { status: 'received' } }),
        this.prisma.rMARequest.count({ where: { status: 'processed' } }),
        this.prisma.rMARequest.count({ where: { status: 'completed' } }),
      ]);

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const refundsThisMonth = await this.prisma.rMARequest.aggregate({
      where: {
        processedDate: { gte: startOfMonth },
        status: 'completed',
      },
      _sum: { refundAmount: true },
    });

    return {
      total,
      requested,
      pendingReview,
      approved,
      received,
      processed,
      completed,
      refundsThisMonth: Number(refundsThisMonth._sum.refundAmount) || 0,
    };
  }

  async findOneRMARequest(id: string) {
    const rma = await this.prisma.rMARequest.findUnique({
      where: { id },
      include: {
        customer: true,
        sale: true,
        items: {
          include: {
            product: true,
          },
        },
        RMAStatusHistory: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!rma) {
      throw new NotFoundException(`RMA request ${id} not found`);
    }

    return rma;
  }

  async createRMARequest(dto: CreateRMARequestDto) {
    const rmaNumber = await this.generateRMANumber();

    const totalRefund = dto.items.reduce((sum, item) => sum + item.refundAmount, 0);

    const rma = await this.prisma.rMARequest.create({
      data: {
        rmaNumber,
        saleId: dto.saleId,
        customerId: dto.customerId,
        type: dto.type,
        reason: dto.reason,
        status: 'requested',
        refundAmount: totalRefund,
        customerNotes: dto.customerNotes,
        internalNotes: dto.notes,
        items: {
          create: dto.items.map((item) => ({
            saleItemId: item.saleItemId,
            productId: item.productId,
            quantity: item.quantity,
            condition: item.condition,
            defectDescription: item.defectDescription,
            refundAmount: item.refundAmount,
          })),
        },
      },
      include: {
        customer: true,
        items: true,
      },
    });

    // Create status history
    await this.prisma.rMAStatusHistory.create({
      data: {
        rmaId: rma.id,
        toStatus: 'requested',
        changedBy: 'system',
        changedByRole: 'system',
        notes: 'RMA request created',
      },
    });

    return rma;
  }

  async updateRMARequest(id: string, dto: UpdateRMARequestDto) {
    const rma = await this.findOneRMARequest(id);
    if (!rma) {
      throw new NotFoundException(`RMA request ${id} not found`);
    }

    return this.prisma.rMARequest.update({
      where: { id },
      data: dto,
    });
  }

  async updateRMAStatus(id: string, dto: UpdateRMAStatusDto) {
    const rma = await this.findOneRMARequest(id);
    if (!rma) {
      throw new NotFoundException(`RMA request ${id} not found`);
    }

    const oldStatus = rma.status;
    const newStatus = dto.status;

    const updated = await this.prisma.rMARequest.update({
      where: { id },
      data: {
        status: newStatus,
        ...(newStatus === 'received' && { receivedDate: new Date() }),
        ...(newStatus === 'processed' && { processedDate: new Date() }),
        ...(newStatus === 'completed' && { processedDate: new Date() }),
      },
    });

    // Create status history
    await this.prisma.rMAStatusHistory.create({
      data: {
        rmaId: id,
        fromStatus: oldStatus,
        toStatus: newStatus,
        changedBy: 'system',
        changedByRole: 'system',
        notes: dto.notes,
        customerNotified: dto.customerNotified || false,
      },
    });

    return updated;
  }

  async approveRMARequest(id: string, dto: ApproveRMARequestDto) {
    const rma = await this.findOneRMARequest(id);
    if (!rma) {
      throw new NotFoundException(`RMA request ${id} not found`);
    }

    return this.prisma.rMARequest.update({
      where: { id },
      data: {
        status: 'approved',
        approvedBy: dto.approvedBy,
        approvedDate: new Date(),
        approvalNotes: dto.approvalNotes,
        expectedBy: dto.expectedBy ? new Date(dto.expectedBy) : null,
        slaDeadline: dto.slaDeadline ? new Date(dto.slaDeadline) : null,
      },
    });
  }

  async rejectRMARequest(id: string, dto: RejectRMARequestDto) {
    const rma = await this.findOneRMARequest(id);
    if (!rma) {
      throw new NotFoundException(`RMA request ${id} not found`);
    }

    return this.prisma.rMARequest.update({
      where: { id },
      data: {
        status: 'rejected',
        rejectedBy: dto.rejectedBy,
        rejectedDate: new Date(),
        rejectionReason: dto.rejectionReason,
      },
    });
  }

  async receiveRMARequest(id: string, dto: ReceiveRMARequestDto) {
    const rma = await this.findOneRMARequest(id);
    if (!rma) {
      throw new NotFoundException(`RMA request ${id} not found`);
    }

    return this.prisma.rMARequest.update({
      where: { id },
      data: {
        status: 'received',
        receivedBy: dto.receivedBy,
        receivedDate: new Date(),
        internalNotes: dto.notes,
      },
    });
  }

  async processRMARequest(id: string, dto: ProcessRMARequestDto) {
    const rma = await this.findOneRMARequest(id);
    if (!rma) {
      throw new NotFoundException(`RMA request ${id} not found`);
    }

    const finalRefund = dto.refundAmount
      ? dto.refundAmount - (dto.restockingFee || 0)
      : rma.refundAmount;

    return this.prisma.rMARequest.update({
      where: { id },
      data: {
        status: 'processed',
        processedBy: dto.processedBy,
        processedDate: new Date(),
        resolution: dto.resolution,
        refundAmount: finalRefund,
        refundMethod: dto.refundMethod,
        replacementSaleId: dto.replacementSaleId,
        restockingFee: dto.restockingFee || 0,
        internalNotes: dto.notes,
      },
    });
  }

  async deleteRMARequest(id: string) {
    const rma = await this.findOneRMARequest(id);
    if (!rma) {
      throw new NotFoundException(`RMA request ${id} not found`);
    }

    if (!['requested', 'rejected', 'cancelled'].includes(rma.status)) {
      throw new BadRequestException('Cannot delete RMA request that is in progress');
    }

    return this.prisma.rMARequest.delete({
      where: { id },
    });
  }
}
