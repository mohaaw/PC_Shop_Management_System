import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import {
  CreateServiceRequestDto,
  UpdateServiceRequestDto,
  AddDiagnosticDto,
  AddPartsUsedDto,
  AddLaborDto,
  UpdateStatusDto,
  ApproveEstimateDto,
  CompleteServiceDto,
  ProcessPickupDto,
  AssignTechnicianDto,
  SendNotificationDto,
  ServiceQueryDto,
} from './dto';

@Injectable()
export class ServiceRepairsService {
  constructor(private prisma: PrismaService) {}

  // Generate unique request number
  private async generateRequestNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    
    const lastRequest = await this.prisma.serviceRequest.findFirst({
      orderBy: { createdAt: 'desc' },
      select: { requestNumber: true },
    });

    let seq = 1;
    if (lastRequest) {
      const match = lastRequest.requestNumber.match(/SRV-(\d{4})(\d{2})-(\d{4})/);
      if (match && match[1] === year && match[2] === month) {
        seq = parseInt(match[3]) + 1;
      }
    }

    return `SRV-${year}${month}-${seq.toString().padStart(4, '0')}`;
  }

  async findAll(query: ServiceQueryDto) {
    const {
      status,
      customerId,
      technicianId,
      priority,
      dateFrom,
      dateTo,
      search,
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
    if (technicianId) {
      where.assignedTo = technicianId;
    }
    if (priority && priority !== 'all') {
      where.priority = priority;
    }
    if (dateFrom || dateTo) {
      where.checkInDate = {};
      if (dateFrom) where.checkInDate.gte = new Date(dateFrom);
      if (dateTo) where.checkInDate.lte = new Date(dateTo);
    }
    if (search) {
      where.OR = [
        { requestNumber: { contains: search, mode: 'insensitive' } },
        { issue: { contains: search, mode: 'insensitive' } },
        { deviceId: { contains: search, mode: 'insensitive' } },
        { model: { contains: search, mode: 'insensitive' } },
        { customer: { firstName: { contains: search, mode: 'insensitive' } } },
        { customer: { lastName: { contains: search, mode: 'insensitive' } } },
        { customer: { email: { contains: search, mode: 'insensitive' } } },
        { customer: { phone: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [total, data] = await Promise.all([
      this.prisma.serviceRequest.count({ where }),
      this.prisma.serviceRequest.findMany({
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

  async getDashboard() {
    const [total, open, inProgress, waitingParts, waitingApproval, completed, readyForPickup] =
      await Promise.all([
        this.prisma.serviceRequest.count(),
        this.prisma.serviceRequest.count({ where: { status: 'open' } }),
        this.prisma.serviceRequest.count({ where: { status: 'in_progress' } }),
        this.prisma.serviceRequest.count({ where: { status: 'waiting_parts' } }),
        this.prisma.serviceRequest.count({ where: { status: 'waiting_approval' } }),
        this.prisma.serviceRequest.count({ where: { status: 'completed' } }),
        this.prisma.serviceRequest.count({ where: { status: 'ready_for_pickup' } }),
      ]);

    // Get overdue services
    const overdue = await this.prisma.serviceRequest.count({
      where: {
        promisedDate: { lt: new Date() },
        status: { notIn: ['completed', 'ready_for_pickup', 'closed', 'cancelled'] },
      },
    });

    // Get revenue this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const completedThisMonth = await this.prisma.serviceRequest.findMany({
      where: {
        status: 'completed',
        completedAt: { gte: startOfMonth },
      },
      select: { actualCost: true },
    });

    const revenueThisMonth = completedThisMonth.reduce(
      (sum, s) => sum + (Number(s.actualCost) || 0),
      0,
    );

    return {
      total,
      open,
      inProgress,
      waitingParts,
      waitingApproval,
      completed,
      readyForPickup,
      overdue,
      revenueThisMonth,
    };
  }

  async getKanban() {
    const services = await this.prisma.serviceRequest.findMany({
      where: {
        status: { notIn: ['closed', 'cancelled'] },
      },
      include: {
        customer: {
          select: {
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const columns = [
      { id: 'open', label: 'Open', services: [] as any[] },
      { id: 'in_progress', label: 'In Progress', services: [] as any[] },
      { id: 'waiting_parts', label: 'Waiting Parts', services: [] as any[] },
      { id: 'waiting_approval', label: 'Waiting Approval', services: [] as any[] },
      { id: 'approved', label: 'Approved', services: [] as any[] },
      { id: 'completed', label: 'Completed', services: [] as any[] },
      { id: 'ready_for_pickup', label: 'Ready for Pickup', services: [] as any[] },
    ];

    services.forEach((service) => {
      const column = columns.find((c) => c.id === service.status);
      if (column) {
        column.services.push({
          id: service.id,
          requestNumber: service.requestNumber,
          title: `${service.deviceType || 'Device'} - ${service.model || 'Unknown'}`,
          customer: `${service.customer.firstName} ${service.customer.lastName}`,
          priority: service.priority,
          estimatedCost: service.estimatedCost,
          checkInDate: service.checkInDate,
          promisedDate: service.promisedDate,
        });
      }
    });

    return { columns };
  }

  async findOne(id: string) {
    const service = await this.prisma.serviceRequest.findUnique({
      where: { id },
      include: {
        customer: true,
        product: true,
        ServiceDiagnostic: {
          include: {
            technician: {
              select: { 
                employeeCode: true,
              },
            },
          },
        },
        ServicePartUsed: {
          include: {
            product: {
              select: { name: true, sku: true },
            },
          },
        },
        ServiceLabor: {
          include: {
            technician: {
              select: { 
                employeeCode: true,
              },
            },
          },
        },
        ServiceStatusHistory: {
          orderBy: { id: 'desc' },
        },
        ServiceCommunication: {
          orderBy: { id: 'desc' },
        },
      },
    });

    if (!service) {
      throw new NotFoundException(`Service request ${id} not found`);
    }

    return service;
  }

  async create(dto: CreateServiceRequestDto) {
    const requestNumber = await this.generateRequestNumber();

    const service = await this.prisma.serviceRequest.create({
      data: {
        ...dto,
        requestNumber,
        status: 'open',
        checkInDate: new Date(),
        customerNotified: false,
      },
      include: {
        customer: true,
      },
    });

    // Create initial status history
    await this.prisma.serviceStatusHistory.create({
      data: {
        serviceRequestId: service.id,
        toStatus: 'open',
        changedBy: 'system',
        changedByRole: 'system',
        notes: 'Service request created',
      },
    });

    return service;
  }

  async update(id: string, dto: UpdateServiceRequestDto) {
    const service = await this.findOne(id);
    if (!service) {
      throw new NotFoundException(`Service request ${id} not found`);
    }

    return this.prisma.serviceRequest.update({
      where: { id },
      data: dto,
    });
  }

  async updateStatus(id: string, dto: UpdateStatusDto) {
    const service = await this.findOne(id);
    if (!service) {
      throw new NotFoundException(`Service request ${id} not found`);
    }

    const oldStatus = service.status;
    const newStatus = dto.status;

    // Update service status
    const updated = await this.prisma.serviceRequest.update({
      where: { id },
      data: {
        status: newStatus,
        ...(newStatus === 'in_progress' && { startedAt: new Date() }),
        ...(newStatus === 'completed' && { completedAt: new Date() }),
        ...(newStatus === 'ready_for_pickup' && { readyForPickupAt: new Date() }),
      },
    });

    // Create status history
    await this.prisma.serviceStatusHistory.create({
      data: {
        serviceRequestId: id,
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

  async addDiagnostic(id: string, dto: AddDiagnosticDto) {
    const service = await this.findOne(id);
    if (!service) {
      throw new NotFoundException(`Service request ${id} not found`);
    }

    const diagnostic = await this.prisma.serviceDiagnostic.create({
      data: {
        ...dto,
        serviceRequestId: id,
      },
    });

    // Update service with diagnosis
    await this.prisma.serviceRequest.update({
      where: { id },
      data: {
        diagnosis: dto.findings,
        recommendedAction: dto.recommendedAction,
      },
    });

    return diagnostic;
  }

  async approve(id: string, dto: ApproveEstimateDto) {
    const service = await this.findOne(id);
    if (!service) {
      throw new NotFoundException(`Service request ${id} not found`);
    }

    return this.prisma.serviceRequest.update({
      where: { id },
      data: {
        status: 'approved',
        estimatedCost: dto.approvedCost,
        customerApproved: dto.customerApproved || true,
        approvedAt: new Date(),
        approvedBy: dto.approvedBy,
      },
    });
  }

  async addPartsUsed(id: string, dto: AddPartsUsedDto) {
    const service = await this.findOne(id);
    if (!service) {
      throw new NotFoundException(`Service request ${id} not found`);
    }

    const partUsed = await this.prisma.servicePartUsed.create({
      data: {
        ...dto,
        serviceRequestId: id,
        totalPrice: dto.quantity * dto.unitPrice,
      },
      include: {
        product: true,
      },
    });

    // Update service actual cost
    const parts = await this.prisma.servicePartUsed.findMany({
      where: { serviceRequestId: id },
      select: { totalPrice: true },
    });

    const labor = await this.prisma.serviceLabor.findMany({
      where: { serviceRequestId: id },
      select: { totalCost: true },
    });

    const totalParts = parts.reduce((sum, p) => sum + Number(p.totalPrice), 0);
    const totalLabor = labor.reduce((sum, l) => sum + Number(l.totalCost), 0);

    await this.prisma.serviceRequest.update({
      where: { id },
      data: {
        actualCost: totalParts + totalLabor,
      },
    });

    return partUsed;
  }

  async addLabor(id: string, dto: AddLaborDto) {
    const service = await this.findOne(id);
    if (!service) {
      throw new NotFoundException(`Service request ${id} not found`);
    }

    const totalCost = (dto.timeSpent / 60) * dto.rate;

    const labor = await this.prisma.serviceLabor.create({
      data: {
        ...dto,
        serviceRequestId: id,
        totalCost,
        completedAt: new Date(),
      },
    });

    // Update service actual cost
    const parts = await this.prisma.servicePartUsed.findMany({
      where: { serviceRequestId: id },
      select: { totalPrice: true },
    });

    const laborRecords = await this.prisma.serviceLabor.findMany({
      where: { serviceRequestId: id },
      select: { totalCost: true },
    });

    const totalParts = parts.reduce((sum, p) => sum + Number(p.totalPrice), 0);
    const totalLabor = laborRecords.reduce((sum, l) => sum + Number(l.totalCost), 0);

    await this.prisma.serviceRequest.update({
      where: { id },
      data: {
        actualCost: totalParts + totalLabor,
      },
    });

    return labor;
  }

  async complete(id: string, dto: CompleteServiceDto) {
    const service = await this.findOne(id);
    if (!service) {
      throw new NotFoundException(`Service request ${id} not found`);
    }

    return this.prisma.serviceRequest.update({
      where: { id },
      data: {
        status: 'completed',
        completedAt: new Date(),
        actualCost: dto.actualCost || service.actualCost,
        warrantyMonths: dto.warrantyMonths || 0,
        customerNotes: dto.notes,
      },
    });
  }

  async processPickup(id: string, dto: ProcessPickupDto) {
    const service = await this.findOne(id);
    if (!service) {
      throw new NotFoundException(`Service request ${id} not found`);
    }

    return this.prisma.serviceRequest.update({
      where: { id },
      data: {
        status: 'closed',
        pickedUpAt: new Date(),
        actualCost: dto.actualCost || service.actualCost,
        customerNotes: dto.notes,
      },
    });
  }

  async assignTechnician(id: string, dto: AssignTechnicianDto) {
    const service = await this.findOne(id);
    if (!service) {
      throw new NotFoundException(`Service request ${id} not found`);
    }

    return this.prisma.serviceRequest.update({
      where: { id },
      data: {
        assignedTo: dto.technicianId,
        assignedToName: dto.technicianName,
        status: 'in_progress',
        startedAt: new Date(),
      },
    });
  }

  async sendNotification(id: string, dto: SendNotificationDto) {
    const service = await this.findOne(id);
    if (!service) {
      throw new NotFoundException(`Service request ${id} not found`);
    }

    const communication = await this.prisma.serviceCommunication.create({
      data: {
        serviceRequestId: id,
        type: dto.method,
        direction: 'outbound',
        content: dto.content,
        sentBy: 'system',
        delivered: true,
      },
    });

    await this.prisma.serviceRequest.update({
      where: { id },
      data: {
        customerNotified: true,
        notificationSentAt: new Date(),
        notificationMethod: dto.method,
      },
    });

    return communication;
  }

  async getTechnicianWorkload(technicianId: string) {
    const [active, completed, stats] = await Promise.all([
      this.prisma.serviceRequest.findMany({
        where: {
          assignedTo: technicianId,
          status: { in: ['open', 'in_progress', 'waiting_parts', 'waiting_approval', 'approved'] },
        },
        include: {
          customer: {
            select: { firstName: true, lastName: true },
          },
        },
        orderBy: { priority: 'desc' },
      }),
      this.prisma.serviceRequest.count({
        where: {
          assignedTo: technicianId,
          status: { in: ['completed', 'ready_for_pickup', 'closed'] },
        },
      }),
      this.prisma.serviceRequest.groupBy({
        by: ['status'],
        where: { assignedTo: technicianId },
        _count: true,
      }),
    ]);

    return {
      technicianId,
      activeCount: active.length,
      completedCount: completed,
      active,
      stats,
    };
  }

  async getCustomerServiceHistory(customerId: string) {
    return this.prisma.serviceRequest.findMany({
      where: { customerId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTurnaroundReport(period?: string) {
    const now = new Date();
    const startDate = new Date();

    if (period === 'week') {
      startDate.setDate(now.getDate() - 7);
    } else if (period === 'month') {
      startDate.setMonth(now.getMonth() - 1);
    } else if (period === 'year') {
      startDate.setFullYear(now.getFullYear() - 1);
    } else {
      startDate.setDate(now.getDate() - 30); // Default 30 days
    }

    const completed = await this.prisma.serviceRequest.findMany({
      where: {
        status: 'completed',
        completedAt: { gte: startDate },
        startedAt: { not: null },
      },
      select: {
        startedAt: true,
        completedAt: true,
      },
    });

    if (completed.length === 0) {
      return { period: period || '30days', avgTurnaround: 0, totalCompleted: 0 };
    }

    const totalHours = completed.reduce((sum, s) => {
      const start = new Date(s.startedAt!);
      const end = new Date(s.completedAt!);
      return sum + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    }, 0);

    return {
      period: period || '30days',
      avgTurnaround: totalHours / completed.length,
      totalCompleted: completed.length,
    };
  }

  async getProductivityReport(period?: string) {
    const now = new Date();
    const startDate = new Date();

    if (period === 'week') {
      startDate.setDate(now.getDate() - 7);
    } else if (period === 'month') {
      startDate.setMonth(now.getMonth() - 1);
    } else if (period === 'year') {
      startDate.setFullYear(now.getFullYear() - 1);
    } else {
      startDate.setDate(now.getDate() - 30);
    }

    const [totalRepairs, totalRevenue, technicianStats] = await Promise.all([
      this.prisma.serviceRequest.count({
        where: {
          completedAt: { gte: startDate },
          status: 'completed',
        },
      }),
      this.prisma.serviceRequest.aggregate({
        where: {
          completedAt: { gte: startDate },
          status: 'completed',
        },
        _sum: { actualCost: true },
      }),
      this.prisma.serviceRequest.groupBy({
        by: ['assignedTo', 'assignedToName'],
        where: {
          completedAt: { gte: startDate },
          status: 'completed',
        },
        _count: true,
        _sum: { actualCost: true },
      }),
    ]);

    return {
      period: period || '30days',
      totalRepairs,
      totalRevenue: Number(totalRevenue._sum.actualCost) || 0,
      technicianStats,
    };
  }

  async delete(id: string) {
    const service = await this.findOne(id);
    if (!service) {
      throw new NotFoundException(`Service request ${id} not found`);
    }

    // Only allow deletion if status is open or cancelled
    if (!['open', 'cancelled'].includes(service.status)) {
      throw new BadRequestException('Cannot delete service request that is in progress');
    }

    return this.prisma.serviceRequest.delete({
      where: { id },
    });
  }
}
