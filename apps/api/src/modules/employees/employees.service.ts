import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

interface EmployeesQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  email?: string;
  position?: string;
  department?: string;
  status?: string;
  isActive?: boolean;
}

interface CreateEmployeeDto {
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  position?: string;
  department?: string;
  hireDate?: Date;
  salary?: number;
  commissionRate?: number;
}

interface UpdateEmployeeDto {
  employeeCode?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  position?: string;
  department?: string;
  hireDate?: Date;
  salary?: number;
  commissionRate?: number;
  status?: string;
}

interface ClockInDto {
  employeeId: string;
  notes?: string;
}

interface ClockOutDto {
  employeeId: string;
  notes?: string;
}

interface CreateTaskDto {
  employeeId: string;
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: Date;
}

interface UpdateTaskDto {
  title?: string;
  description?: string;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority?: 'low' | 'medium' | 'high';
  dueDate?: Date;
}

@Injectable()
export class EmployeesService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get all employees with pagination and filters
   */
  async findAll(params: EmployeesQueryParams) {
    const {
      page = 1,
      limit = 20,
      search,
      email,
      position,
      department,
      status,
      isActive,
    } = params;

    const skip = (page - 1) * limit;
    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (email) {
      where.email = { contains: email };
    }

    if (position) {
      where.position = { contains: position };
    }

    if (department) {
      where.department = { contains: department };
    }

    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { email: { contains: search } },
        { employeeCode: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    const [employees, total] = await Promise.all([
      this.prisma.employee.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: {
            select: {
              email: true,
              role: true,
              isActive: true,
              lastLoginAt: true,
            },
          },
          _count: {
            select: {
              sales: true,
              tasks: true,
              commissions: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.employee.count({ where }),
    ]);

    return {
      data: employees,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get employee by ID
   */
  async findOne(id: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            email: true,
            role: true,
            isActive: true,
            lastLoginAt: true,
            createdAt: true,
          },
        },
        sales: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            location: { select: { name: true } },
            customer: { select: { firstName: true, lastName: true } },
            items: {
              take: 5,
              include: {
                product: { select: { name: true, sku: true } },
              },
            },
          },
        },
        commissions: {
          where: { isPaid: false },
          orderBy: { createdAt: 'desc' },
          include: {
            sale: {
              select: {
                invoiceNumber: true,
                totalAmount: true,
                createdAt: true,
              },
            },
          },
        },
        tasks: {
          where: { status: { not: 'completed' } },
          orderBy: { createdAt: 'desc' },
        },
        attendances: {
          take: 30,
          orderBy: { date: 'desc' },
        },
        _count: {
          select: {
            sales: true,
            tasks: true,
            commissions: true,
            attendances: true,
          },
        },
      },
    });

    if (!employee) {
      throw new NotFoundException(`Employee ${id} not found`);
    }

    return employee;
  }

  /**
   * Get employee statistics
   */
  async getStatistics(employeeId: string, startDate?: Date, endDate?: Date) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException(`Employee ${employeeId} not found`);
    }

    const where: any = { employeeId };
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const [
      totalSales,
      totalRevenue,
      totalCommissions,
      paidCommissions,
      pendingCommissions,
      attendanceStats,
      taskStats,
    ] = await Promise.all([
      this.prisma.sale.count({ where }),
      this.prisma.sale.aggregate({
        where,
        _sum: { totalAmount: true },
      }),
      this.prisma.commission.aggregate({
        where: { employeeId },
        _sum: { amount: true },
      }),
      this.prisma.commission.aggregate({
        where: { employeeId, isPaid: true },
        _sum: { amount: true },
      }),
      this.prisma.commission.aggregate({
        where: { employeeId, isPaid: false },
        _sum: { amount: true },
      }),
      this.prisma.attendance.groupBy({
        by: ['status'],
        where: {
          employeeId,
          date: {
            gte: startDate || new Date(new Date().setMonth(new Date().getMonth() - 1)),
          },
        },
        _count: { id: true },
      }),
      this.prisma.task.groupBy({
        by: ['status'],
        where: { employeeId },
        _count: { id: true },
      }),
    ]);

    return {
      employeeId,
      name: `${employee.firstName} ${employee.lastName}`,
      position: employee.position,
      department: employee.department,
      sales: {
        total: totalSales,
        revenue: totalRevenue._sum.totalAmount?.toNumber() || 0,
        averageOrderValue:
          totalSales > 0
            ? (totalRevenue._sum.totalAmount?.toNumber() || 0) / totalSales
            : 0,
      },
      commissions: {
        total: totalCommissions._sum.amount?.toNumber() || 0,
        paid: paidCommissions._sum.amount?.toNumber() || 0,
        pending: pendingCommissions._sum.amount?.toNumber() || 0,
      },
      attendance: attendanceStats.reduce(
        (acc: any, stat: any) => {
          acc[stat.status] = stat._count.id;
          return acc;
        },
        { present: 0, absent: 0, late: 0, leave: 0 },
      ),
      tasks: taskStats.reduce(
        (acc: any, stat: any) => {
          acc[stat.status] = stat._count.id;
          return acc;
        },
        { pending: 0, in_progress: 0, completed: 0, cancelled: 0 },
      ),
    };
  }

  /**
   * Create a new employee
   */
  async create(data: CreateEmployeeDto) {
    // Check for duplicate employee code
    const existingCode = await this.prisma.employee.findFirst({
      where: { employeeCode: data.employeeCode },
    });

    if (existingCode) {
      throw new ConflictException(
        `Employee with code ${data.employeeCode} already exists`,
      );
    }

    // Check for duplicate email
    const existingEmail = await this.prisma.employee.findFirst({
      where: { email: data.email },
    });

    if (existingEmail) {
      throw new ConflictException(`Employee with email ${data.email} already exists`);
    }

    // Create user account for employee
    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        password: '', // Password should be set via separate endpoint
        role: 'cashier', // Default role
      },
    });

    return this.prisma.employee.create({
      data: {
        userId: user.id,
        employeeCode: data.employeeCode,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        position: data.position,
        department: data.department,
        hireDate: data.hireDate,
        salary: data.salary,
        commissionRate: data.commissionRate || 0,
        status: 'active',
      },
      include: {
        user: {
          select: {
            email: true,
            role: true,
          },
        },
      },
    });
  }

  /**
   * Update an employee
   */
  async update(id: string, data: UpdateEmployeeDto) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundException(`Employee ${id} not found`);
    }

    // Check for duplicate employee code if changing
    if (data.employeeCode && data.employeeCode !== employee.employeeCode) {
      const existing = await this.prisma.employee.findFirst({
        where: { employeeCode: data.employeeCode, id: { not: id } },
      });

      if (existing) {
        throw new ConflictException(
          `Employee with code ${data.employeeCode} already exists`,
        );
      }
    }

    // Check for duplicate email if changing
    if (data.email && data.email !== employee.email) {
      const existing = await this.prisma.employee.findFirst({
        where: { email: data.email, id: { not: id } },
      });

      if (existing) {
        throw new ConflictException(`Employee with email ${data.email} already exists`);
      }

      // Update user email as well
      await this.prisma.user.update({
        where: { id: employee.userId },
        data: { email: data.email },
      });
    }

    return this.prisma.employee.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete an employee (soft delete by setting status to terminated)
   */
  async delete(id: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
    });

    if (!employee) {
      throw new NotFoundException(`Employee ${id} not found`);
    }

    // Check if employee has sales
    const salesCount = await this.prisma.sale.count({
      where: { employeeId: id },
    });

    if (salesCount > 0) {
      // Soft delete - set status to terminated
      return this.prisma.employee.update({
        where: { id },
        data: { status: 'terminated' },
      });
    }

    // Delete user and employee
    return this.prisma.$transaction([
      this.prisma.user.delete({ where: { id: employee.userId } }),
      this.prisma.employee.delete({ where: { id } }),
    ]);
  }

  /**
   * Clock in an employee
   */
  async clockIn(employeeId: string, notes?: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException(`Employee ${employeeId} not found`);
    }

    if (employee.status !== 'active') {
      throw new BadRequestException('Cannot clock in an inactive employee');
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if already clocked in today
    const existingAttendance = await this.prisma.attendance.findFirst({
      where: {
        employeeId,
        date: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
      },
    });

    if (existingAttendance) {
      throw new BadRequestException('Employee has already clocked in today');
    }

    const now = new Date();
    const hour = now.getHours();
    const isLate = hour >= 9; // Consider late if after 9 AM

    return this.prisma.attendance.create({
      data: {
        employeeId,
        date: today,
        clockIn: now,
        status: isLate ? 'late' : 'present',
        notes,
      },
    });
  }

  /**
   * Clock out an employee
   */
  async clockOut(employeeId: string, notes?: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException(`Employee ${employeeId} not found`);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find today's attendance record
    const attendance = await this.prisma.attendance.findFirst({
      where: {
        employeeId,
        date: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
      },
    });

    if (!attendance) {
      throw new BadRequestException('Employee has not clocked in today');
    }

    if (attendance.clockOut) {
      throw new BadRequestException('Employee has already clocked out today');
    }

    return this.prisma.attendance.update({
      where: { id: attendance.id },
      data: {
        clockOut: new Date(),
        notes: notes ? `${attendance.notes || ''}\n${notes}` : attendance.notes,
      },
    });
  }

  /**
   * Get employee attendance records
   */
  async getAttendance(
    employeeId: string,
    startDate?: Date,
    endDate?: Date,
    page: number = 1,
    limit: number = 30,
  ) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException(`Employee ${employeeId} not found`);
    }

    const skip = (page - 1) * limit;
    const where: any = { employeeId };

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = startDate;
      if (endDate) where.date.lte = endDate;
    }

    const [attendances, total] = await Promise.all([
      this.prisma.attendance.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: 'desc' },
      }),
      this.prisma.attendance.count({ where }),
    ]);

    // Calculate summary
    const summary = attendances.reduce(
      (acc: any, att: any) => {
        acc[att.status] = (acc[att.status] || 0) + 1;
        return acc;
      },
      { present: 0, absent: 0, late: 0, leave: 0 },
    );

    return {
      employeeId,
      attendances,
      summary,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get today's attendance
   */
  async getTodayAttendance() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendances = await this.prisma.attendance.findMany({
      where: {
        date: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
      },
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            position: true,
            department: true,
          },
        },
      },
      orderBy: { clockIn: 'desc' },
    });

    const summary = {
      present: attendances.filter((a) => a.status === 'present').length,
      late: attendances.filter((a) => a.status === 'late').length,
      absent: 0, // Would need to calculate based on all active employees
      totalClockedIn: attendances.length,
    };

    return {
      attendances,
      summary,
      date: today,
    };
  }

  /**
   * Create a task for an employee
   */
  async createTask(data: CreateTaskDto) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: data.employeeId },
    });

    if (!employee) {
      throw new NotFoundException(`Employee ${data.employeeId} not found`);
    }

    return this.prisma.task.create({
      data: {
        employeeId: data.employeeId,
        title: data.title,
        description: data.description,
        priority: data.priority || 'medium',
        status: 'pending',
        dueDate: data.dueDate,
      },
      include: {
        employee: {
          select: {
            firstName: true,
            lastName: true,
            employeeCode: true,
          },
        },
      },
    });
  }

  /**
   * Update a task
   */
  async updateTask(taskId: string, data: UpdateTaskDto) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundException(`Task ${taskId} not found`);
    }

    const updateData: any = { ...data };

    if (data.status === 'completed' && !task.completedAt) {
      updateData.completedAt = new Date();
    }

    return this.prisma.task.update({
      where: { id: taskId },
      data: updateData,
    });
  }

  /**
   * Get employee tasks
   */
  async getTasks(
    employeeId: string,
    status?: string,
    page: number = 1,
    limit: number = 20,
  ) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException(`Employee ${employeeId} not found`);
    }

    const skip = (page - 1) * limit;
    const where: any = { employeeId };

    if (status) {
      where.status = status;
    }

    const [tasks, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.task.count({ where }),
    ]);

    return {
      data: tasks,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Calculate commission for a sale
   */
  async calculateCommission(employeeId: string, saleId: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException(`Employee ${employeeId} not found`);
    }

    const sale = await this.prisma.sale.findUnique({
      where: { id: saleId },
    });

    if (!sale) {
      throw new NotFoundException(`Sale ${saleId} not found`);
    }

    if (sale.employeeId !== employeeId) {
      throw new BadRequestException('Sale does not belong to this employee');
    }

    const commissionRate = employee.commissionRate.toNumber();
    const commissionAmount = sale.totalAmount.toNumber() * (commissionRate / 100);

    return {
      employeeId,
      saleId,
      saleTotal: sale.totalAmount.toNumber(),
      commissionRate,
      commissionAmount,
    };
  }

  /**
   * Create commission record for a sale
   */
  async createCommission(employeeId: string, saleId: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException(`Employee ${employeeId} not found`);
    }

    const sale = await this.prisma.sale.findUnique({
      where: { id: saleId },
    });

    if (!sale) {
      throw new NotFoundException(`Sale ${saleId} not found`);
    }

    // Check if commission already exists
    const existing = await this.prisma.commission.findFirst({
      where: { employeeId, saleId },
    });

    if (existing) {
      throw new ConflictException('Commission already exists for this sale');
    }

    const commissionRate = employee.commissionRate.toNumber();
    const commissionAmount = sale.totalAmount.toNumber() * (commissionRate / 100);

    return this.prisma.commission.create({
      data: {
        employeeId,
        saleId,
        amount: commissionAmount,
        isPaid: false,
      },
      include: {
        sale: {
          select: {
            invoiceNumber: true,
            totalAmount: true,
          },
        },
      },
    });
  }

  /**
   * Get employee commissions
   */
  async getCommissions(
    employeeId: string,
    isPaid?: boolean,
    page: number = 1,
    limit: number = 20,
  ) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      throw new NotFoundException(`Employee ${employeeId} not found`);
    }

    const skip = (page - 1) * limit;
    const where: any = { employeeId };

    if (isPaid !== undefined) {
      where.isPaid = isPaid;
    }

    const [commissions, total] = await Promise.all([
      this.prisma.commission.findMany({
        where,
        skip,
        take: limit,
        include: {
          sale: {
            select: {
              invoiceNumber: true,
              totalAmount: true,
              createdAt: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.commission.count({ where }),
    ]);

    const summary = {
      total: commissions.reduce(
        (sum: number, c: any) => sum + c.amount.toNumber(),
        0,
      ),
      paid: commissions
        .filter((c: any) => c.isPaid)
        .reduce((sum: number, c: any) => sum + c.amount.toNumber(), 0),
      pending: commissions
        .filter((c: any) => !c.isPaid)
        .reduce((sum: number, c: any) => sum + c.amount.toNumber(), 0),
    };

    return {
      data: commissions,
      summary,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Mark commission as paid
   */
  async markCommissionAsPaid(commissionId: string) {
    const commission = await this.prisma.commission.findUnique({
      where: { id: commissionId },
    });

    if (!commission) {
      throw new NotFoundException(`Commission ${commissionId} not found`);
    }

    if (commission.isPaid) {
      throw new BadRequestException('Commission is already marked as paid');
    }

    return this.prisma.commission.update({
      where: { id: commissionId },
      data: {
        isPaid: true,
        paidAt: new Date(),
      },
    });
  }

  /**
   * Get pending commissions for payroll
   */
  async getPendingCommissionsForPayroll(employeeId?: string) {
    const where: any = { isPaid: false };

    if (employeeId) {
      where.employeeId = employeeId;
    }

    const commissions = await this.prisma.commission.findMany({
      where,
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
        sale: {
          select: {
            invoiceNumber: true,
            totalAmount: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Group by employee
    const byEmployee = commissions.reduce((acc: any, comm: any) => {
      if (!acc[comm.employeeId]) {
        acc[comm.employeeId] = {
          employee: comm.employee,
          commissions: [],
          total: 0,
        };
      }
      acc[comm.employeeId].commissions.push(comm);
      acc[comm.employeeId].total += comm.amount.toNumber();
      return acc;
    }, {});

    return Object.values(byEmployee);
  }

  /**
   * Search employees
   */
  async search(query: string, limit: number = 10) {
    const employees = await this.prisma.employee.findMany({
      where: {
        status: 'active',
        OR: [
          { firstName: { contains: query } },
          { lastName: { contains: query } },
          { email: { contains: query } },
          { employeeCode: { contains: query } },
        ],
      },
      take: limit,
      select: {
        id: true,
        employeeCode: true,
        firstName: true,
        lastName: true,
        email: true,
        position: true,
        department: true,
        status: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return employees.map((e) => ({
      id: e.id,
      employeeCode: e.employeeCode,
      name: `${e.firstName} ${e.lastName}`,
      email: e.email,
      position: e.position,
      department: e.department,
      status: e.status,
    }));
  }
}
