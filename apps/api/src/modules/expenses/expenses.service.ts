import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import {
  CreateExpenseDto,
  UpdateExpenseDto,
  CreateExpenseCategoryDto,
  UpdateExpenseCategoryDto,
  ExpenseQueryDto,
  ExpenseStatus,
} from './dto';

@Injectable()
export class ExpensesService {
  private readonly DEFAULT_PAGE = 1;
  private readonly DEFAULT_LIMIT = 20;

  constructor(private prisma: PrismaService) {}

  // ==========================================================================
  // EXPENSE CATEGORY METHODS
  // ==========================================================================

  async findAllCategories() {
    return this.prisma.expenseCategory.findMany({
      include: {
        parent: true,
        children: true,
        _count: {
          select: {
            expenses: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  async findCategoryById(id: string) {
    const category = await this.prisma.expenseCategory.findUnique({
      where: { id },
      include: {
        parent: true,
        children: true,
        expenses: {
          take: 10,
          orderBy: {
            expenseDate: 'desc',
          },
        },
        _count: {
          select: {
            expenses: true,
          },
        },
      },
    });

    if (!category) {
      throw new NotFoundException(`Expense category with ID "${id}" not found`);
    }

    return category;
  }

  async createCategory(dto: CreateExpenseCategoryDto) {
    // Check for duplicate code
    const existing = await this.prisma.expenseCategory.findUnique({
      where: { code: dto.code },
    });

    if (existing) {
      throw new BadRequestException(`Expense category with code "${dto.code}" already exists`);
    }

    // Verify parent category if provided
    if (dto.parentCategoryId) {
      const parent = await this.prisma.expenseCategory.findUnique({
        where: { id: dto.parentCategoryId },
      });

      if (!parent) {
        throw new BadRequestException(`Parent category with ID "${dto.parentCategoryId}" not found`);
      }
    }

    return this.prisma.expenseCategory.create({
      data: {
        name: dto.name,
        code: dto.code,
        parentCategoryId: dto.parentCategoryId,
        description: dto.description,
        budgetAmount: dto.budgetAmount,
        budgetPeriod: dto.budgetPeriod,
      },
      include: {
        parent: true,
        children: true,
      },
    });
  }

  async updateCategory(id: string, dto: UpdateExpenseCategoryDto) {
    const existing = await this.prisma.expenseCategory.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Expense category with ID "${id}" not found`);
    }

    return this.prisma.expenseCategory.update({
      where: { id },
      data: dto,
      include: {
        parent: true,
        children: true,
      },
    });
  }

  async deleteCategory(id: string) {
    const existing = await this.prisma.expenseCategory.findUnique({
      where: { id },
      include: {
        expenses: true,
      },
    });

    if (!existing) {
      throw new NotFoundException(`Expense category with ID "${id}" not found`);
    }

    if (existing.expenses.length > 0) {
      throw new BadRequestException(
        `Cannot delete category with ${existing.expenses.length} expenses. Delete or reassign expenses first.`,
      );
    }

    return this.prisma.expenseCategory.delete({
      where: { id },
    });
  }

  // ==========================================================================
  // EXPENSE METHODS
  // ==========================================================================

  async findAll(query: ExpenseQueryDto) {
    const {
      page = this.DEFAULT_PAGE,
      limit = this.DEFAULT_LIMIT,
      categoryId,
      status,
      paymentMethod,
      startDate,
      endDate,
      recurring,
      query: searchQuery,
    } = query;

    const skip = (page - 1) * limit;
    const where: any = {};

    // Category filter
    if (categoryId) {
      where.categoryId = categoryId;
    }

    // Status filter
    if (status) {
      where.status = status;
    }

    // Payment method filter
    if (paymentMethod) {
      where.paymentMethod = paymentMethod;
    }

    // Date range filter
    if (startDate || endDate) {
      where.expenseDate = {};
      if (startDate) {
        where.expenseDate.gte = new Date(startDate);
      }
      if (endDate) {
        where.expenseDate.lte = new Date(endDate);
      }
    }

    // Recurring filter
    if (recurring !== undefined) {
      where.recurring = recurring;
    }

    // Search query
    if (searchQuery) {
      where.OR = [
        { description: { contains: searchQuery } },
        { vendor: { contains: searchQuery } },
        { expenseNumber: { contains: searchQuery } },
      ];
    }

    const [expenses, total] = await Promise.all([
      this.prisma.expense.findMany({
        where,
        skip,
        take: limit,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
        },
        orderBy: {
          expenseDate: 'desc',
        },
      }),
      this.prisma.expense.count({ where }),
    ]);

    return {
      data: expenses,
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

  async findOne(id: string) {
    const expense = await this.prisma.expense.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            code: true,
            description: true,
          },
        },
        attachments: true,
      },
    });

    if (!expense) {
      throw new NotFoundException(`Expense with ID "${id}" not found`);
    }

    return expense;
  }

  async findByNumber(expenseNumber: string) {
    const expense = await this.prisma.expense.findUnique({
      where: { expenseNumber },
      include: {
        category: true,
        attachments: true,
      },
    });

    if (!expense) {
      throw new NotFoundException(`Expense with number "${expenseNumber}" not found`);
    }

    return expense;
  }

  async create(dto: CreateExpenseDto) {
    // Verify category exists
    const category = await this.prisma.expenseCategory.findUnique({
      where: { id: dto.categoryId },
    });

    if (!category) {
      throw new BadRequestException(`Expense category with ID "${dto.categoryId}" not found`);
    }

    // Generate expense number
    const expenseNumber = await this.generateExpenseNumber();

    // Calculate total amount
    const amount = Number(dto.amount);
    const taxAmount = Number(dto.taxAmount || 0);
    const totalAmount = Number(amount) + Number(taxAmount);

    return this.prisma.expense.create({
      data: {
        expenseNumber,
        categoryId: dto.categoryId,
        vendor: dto.vendor,
        amount: dto.amount,
        taxAmount: dto.taxAmount || 0,
        totalAmount,
        paymentMethod: dto.paymentMethod,
        expenseDate: new Date(dto.expenseDate),
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        description: dto.description,
        receiptUrl: dto.receiptUrl,
        receiptData: dto.receiptData,
        recurring: dto.recurring || false,
        recurringPattern: dto.recurringPattern,
        tags: dto.tags,
        status: ExpenseStatus.DRAFT,
      },
      include: {
        category: true,
      },
    });
  }

  async update(id: string, dto: UpdateExpenseDto) {
    const existing = await this.prisma.expense.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Expense with ID "${id}" not found`);
    }

    // Verify category if changing
    if (dto.categoryId) {
      const category = await this.prisma.expenseCategory.findUnique({
        where: { id: dto.categoryId },
      });

      if (!category) {
        throw new BadRequestException(`Expense category with ID "${dto.categoryId}" not found`);
      }
    }

    // Calculate total amount if amount or tax changed
    const amount = Number(dto.amount ?? existing.amount);
    const taxAmount = Number(dto.taxAmount ?? existing.taxAmount);
    const totalAmount = Number(amount) + Number(taxAmount);

    return this.prisma.expense.update({
      where: { id },
      data: {
        ...dto,
        totalAmount,
      },
      include: {
        category: true,
      },
    });
  }

  async updateStatus(id: string, status: ExpenseStatus, userId?: string) {
    const expense = await this.prisma.expense.findUnique({
      where: { id },
    });

    if (!expense) {
      throw new NotFoundException(`Expense with ID "${id}" not found`);
    }

    const updateData: any = { status };

    if (status === ExpenseStatus.APPROVED) {
      updateData.approvedAt = new Date();
      updateData.approvedBy = userId || 'system';
    } else if (status === ExpenseStatus.REJECTED) {
      updateData.rejectedAt = new Date();
      updateData.rejectedBy = userId || 'system';
    } else if (status === ExpenseStatus.PAID) {
      updateData.paidDate = new Date();
    }

    return this.prisma.expense.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
      },
    });
  }

  async approve(id: string, userId?: string) {
    return this.updateStatus(id, ExpenseStatus.APPROVED, userId);
  }

  async reject(id: string, reason: string, userId?: string) {
    const expense = await this.prisma.expense.findUnique({
      where: { id },
    });

    if (!expense) {
      throw new NotFoundException(`Expense with ID "${id}" not found`);
    }

    return this.prisma.expense.update({
      where: { id },
      data: {
        status: ExpenseStatus.REJECTED,
        rejectedAt: new Date(),
        rejectedBy: userId || 'system',
        rejectionReason: reason,
      },
      include: {
        category: true,
      },
    });
  }

  async markAsPaid(id: string) {
    const expense = await this.prisma.expense.findUnique({
      where: { id },
    });

    if (!expense) {
      throw new NotFoundException(`Expense with ID "${id}" not found`);
    }

    if (expense.status !== ExpenseStatus.APPROVED) {
      throw new BadRequestException('Only approved expenses can be marked as paid');
    }

    return this.prisma.expense.update({
      where: { id },
      data: {
        status: ExpenseStatus.PAID,
        paidDate: new Date(),
      },
      include: {
        category: true,
      },
    });
  }

  async remove(id: string) {
    const expense = await this.prisma.expense.findUnique({
      where: { id },
    });

    if (!expense) {
      throw new NotFoundException(`Expense with ID "${id}" not found`);
    }

    if (expense.status !== ExpenseStatus.DRAFT && expense.status !== ExpenseStatus.REJECTED) {
      throw new BadRequestException('Only draft or rejected expenses can be deleted');
    }

    return this.prisma.expense.delete({
      where: { id },
    });
  }

  async getStatistics() {
    const [totalExpenses, pendingExpenses, approvedExpenses, paidExpenses, monthlyTotal] =
      await Promise.all([
        this.prisma.expense.aggregate({
          _sum: { totalAmount: true },
          _count: true,
        }),
        this.prisma.expense.aggregate({
          _sum: { totalAmount: true },
          _count: true,
          where: { status: ExpenseStatus.PENDING },
        }),
        this.prisma.expense.aggregate({
          _sum: { totalAmount: true },
          _count: true,
          where: { status: ExpenseStatus.APPROVED },
        }),
        this.prisma.expense.aggregate({
          _sum: { totalAmount: true },
          _count: true,
          where: { status: ExpenseStatus.PAID },
        }),
        this.prisma.expense.aggregate({
          _sum: { totalAmount: true },
          where: {
            expenseDate: {
              gte: new Date(new Date().setDate(1)), // First day of current month
            },
          },
        }),
      ]);

    return {
      totalExpenses: totalExpenses._sum.totalAmount || 0,
      totalExpensesCount: totalExpenses._count,
      pendingExpenses: pendingExpenses._sum.totalAmount || 0,
      pendingExpensesCount: pendingExpenses._count,
      approvedExpenses: approvedExpenses._sum.totalAmount || 0,
      approvedExpensesCount: approvedExpenses._count,
      paidExpenses: paidExpenses._sum.totalAmount || 0,
      paidExpensesCount: paidExpenses._count,
      monthlyTotal: monthlyTotal._sum.totalAmount || 0,
    };
  }

  async getCategoryBreakdown(startDate?: string, endDate?: string) {
    const where: any = {};

    if (startDate || endDate) {
      where.expenseDate = {};
      if (startDate) {
        where.expenseDate.gte = new Date(startDate);
      }
      if (endDate) {
        where.expenseDate.lte = new Date(endDate);
      }
    }

    const expenses = await this.prisma.expense.findMany({
      where,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    const breakdown = expenses.reduce((acc, expense) => {
      const categoryName = expense.category?.name || 'Uncategorized';
      if (!acc[categoryName]) {
        acc[categoryName] = {
          category: expense.category?.name || 'Uncategorized',
          total: 0,
          count: 0,
        };
      }
      acc[categoryName].total += Number(expense.totalAmount);
      acc[categoryName].count += 1;
      return acc;
    }, {} as Record<string, { category: string; total: number; count: number }>);

    return Object.values(breakdown).sort((a, b) => b.total - a.total);
  }

  private async generateExpenseNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');

    const lastExpense = await this.prisma.expense.findFirst({
      where: {
        expenseNumber: {
          startsWith: `EXP-${year}-${month}-`,
        },
      },
      orderBy: {
        expenseNumber: 'desc',
      },
    });

    let sequence = 1;
    if (lastExpense) {
      const parts = lastExpense.expenseNumber.split('-');
      const lastSeq = parseInt(parts[parts.length - 1], 10);
      sequence = lastSeq + 1;
    }

    return `EXP-${year}-${month}-${String(sequence).padStart(4, '0')}`;
  }
}
