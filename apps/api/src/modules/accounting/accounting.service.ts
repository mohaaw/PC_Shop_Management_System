import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { Prisma } from '@prisma/client';

export interface CreateAccountDto {
  code: string;
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
  parentId?: string;
  balance?: number;
}

export interface UpdateAccountDto {
  name?: string;
  type?: string;
  parentId?: string;
  isActive?: boolean;
}

export interface CreateJournalEntryDto {
  accountId: string;
  debit?: number;
  credit?: number;
  description?: string;
  referenceType?: string;
  referenceId?: string;
}

export interface JournalEntryWithAccount {
  id: string;
  entryNumber: string;
  accountId: string;
  debit: number;
  credit: number;
  description: string | null;
  referenceType: string | null;
  referenceId: string | null;
  createdAt: Date;
  account: {
    code: string;
    name: string;
    type: string;
  };
}

export interface TrialBalance {
  accounts: Array<{
    code: string;
    name: string;
    type: string;
    debit: number;
    credit: number;
    balance: number;
  }>;
  totals: {
    totalDebit: number;
    totalCredit: number;
    difference: number;
  };
}

export interface IncomeStatement {
  revenue: {
    total: number;
    accounts: Array<{ code: string; name: string; amount: number }>;
  };
  expenses: {
    total: number;
    accounts: Array<{ code: string; name: string; amount: number }>;
  };
  netIncome: number;
  period: {
    start: Date;
    end: Date;
  };
}

export interface BalanceSheet {
  assets: {
    current: {
      total: number;
      accounts: Array<{ code: string; name: string; amount: number }>;
    };
    nonCurrent: {
      total: number;
      accounts: Array<{ code: string; name: string; amount: number }>;
    };
    total: number;
  };
  liabilities: {
    current: {
      total: number;
      accounts: Array<{ code: string; name: string; amount: number }>;
    };
    nonCurrent: {
      total: number;
      accounts: Array<{ code: string; name: string; amount: number }>;
    };
    total: number;
  };
  equity: {
    total: number;
    accounts: Array<{ code: string; name: string; amount: number }>;
  };
  totalLiabilitiesAndEquity: number;
  asOf: Date;
}

export interface CashFlowStatement {
  operatingActivities: {
    netIncome: number;
    adjustments: Array<{ description: string; amount: number }>;
    netCash: number;
  };
  investingActivities: {
    total: number;
    items: Array<{ description: string; amount: number }>;
  };
  financingActivities: {
    total: number;
    items: Array<{ description: string; amount: number }>;
  };
  netChangeInCash: number;
  openingCash: number;
  closingCash: number;
  period: {
    start: Date;
    end: Date;
  };
}

@Injectable()
export class AccountingService {
  constructor(private prisma: PrismaService) {}

  // ============================================
  // CHART OF ACCOUNTS
  // ============================================

  /**
   * Get all accounts (Chart of Accounts)
   */
  async getChartOfAccounts(includeInactive: boolean = false): Promise<any[]> {
    const where: Prisma.AccountWhereInput = includeInactive ? {} : { isActive: true };

    const accounts = await this.prisma.account.findMany({
      where,
      include: {
        parent: true,
        children: true,
      },
      orderBy: { code: 'asc' },
    });

    return this.buildAccountTree(accounts);
  }

  /**
   * Get account by ID
   */
  async getAccountById(id: string): Promise<any> {
    const account = await this.prisma.account.findUnique({
      where: { id },
      include: {
        parent: true,
        children: true,
        journalEntries: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!account) {
      throw new NotFoundException(`Account with ID ${id} not found`);
    }

    return account;
  }

  /**
   * Get account by code
   */
  async getAccountByCode(code: string): Promise<any> {
    const account = await this.prisma.account.findUnique({
      where: { code },
      include: {
        parent: true,
        children: true,
      },
    });

    if (!account) {
      throw new NotFoundException(`Account with code ${code} not found`);
    }

    return account;
  }

  /**
   * Create new account
   */
  async createAccount(data: CreateAccountDto): Promise<any> {
    // Validate account code format (e.g., 1000, 1100, 1110)
    if (!/^\d{4,}$/.test(data.code)) {
      throw new BadRequestException('Account code must be numeric and at least 4 digits');
    }

    // Check for duplicate code
    const existing = await this.prisma.account.findUnique({
      where: { code: data.code },
    });

    if (existing) {
      throw new BadRequestException(`Account with code ${data.code} already exists`);
    }

    // Validate parent if provided
    if (data.parentId) {
      const parent = await this.prisma.account.findUnique({
        where: { id: data.parentId },
      });

      if (!parent) {
        throw new NotFoundException(`Parent account with ID ${data.parentId} not found`);
      }

      if (!parent.isActive) {
        throw new BadRequestException('Cannot create child account under inactive parent');
      }
    }

    return this.prisma.account.create({
      data: {
        code: data.code,
        name: data.name,
        type: data.type,
        parentId: data.parentId,
        balance: data.balance || 0,
      },
      include: {
        parent: true,
        children: true,
      },
    });
  }

  /**
   * Update account
   */
  async updateAccount(id: string, data: UpdateAccountDto): Promise<any> {
    const existing = await this.prisma.account.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Account with ID ${id} not found`);
    }

    // Check for circular reference if changing parent
    if (data.parentId && data.parentId !== existing.parentId) {
      const children = await this.getDescendantAccountIds(id);
      if (children.includes(data.parentId)) {
        throw new BadRequestException('Cannot set parent to a descendant account (circular reference)');
      }
    }

    return this.prisma.account.update({
      where: { id },
      data: {
        name: data.name,
        type: data.type,
        parentId: data.parentId,
        isActive: data.isActive,
      },
      include: {
        parent: true,
        children: true,
      },
    });
  }

  /**
   * Delete account (soft delete by setting inactive)
   */
  async deleteAccount(id: string): Promise<void> {
    const account = await this.prisma.account.findUnique({
      where: { id },
      include: {
        children: true,
        journalEntries: true,
      },
    });

    if (!account) {
      throw new NotFoundException(`Account with ID ${id} not found`);
    }

    // Check if account has journal entries
    if (account.journalEntries.length > 0) {
      throw new BadRequestException('Cannot delete account with existing journal entries. Set as inactive instead.');
    }

    // Deactivate account and all children
    await this.deactivateAccountAndChildren(id);
  }

  /**
   * Get accounts by type
   */
  async getAccountsByType(type: string): Promise<any[]> {
    return this.prisma.account.findMany({
      where: {
        type,
        isActive: true,
      },
      orderBy: { code: 'asc' },
    });
  }

  /**
   * Search accounts
   */
  async searchAccounts(query: string): Promise<any[]> {
    return this.prisma.account.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: query } },
          { code: { contains: query } },
        ],
      },
      orderBy: { code: 'asc' },
      take: 20,
    });
  }

  // ============================================
  // JOURNAL ENTRIES
  // ============================================

  /**
   * Create journal entry
   */
  async createJournalEntry(data: CreateJournalEntryDto): Promise<JournalEntryWithAccount> {
    const account = await this.prisma.account.findUnique({
      where: { id: data.accountId },
    });

    if (!account) {
      throw new NotFoundException(`Account with ID ${data.accountId} not found`);
    }

    if (!account.isActive) {
      throw new BadRequestException('Cannot create journal entry for inactive account');
    }

    // Validate that either debit or credit is provided (not both, not neither)
    const hasDebit = data.debit !== undefined && data.debit > 0;
    const hasCredit = data.credit !== undefined && data.credit > 0;

    if (hasDebit && hasCredit) {
      throw new BadRequestException('Journal entry must have either debit or credit, not both');
    }

    if (!hasDebit && !hasCredit) {
      throw new BadRequestException('Journal entry must have either debit or credit');
    }

    // Generate unique entry number
    const entryNumber = await this.generateEntryNumber();

    // Create the journal entry
    const entry = await this.prisma.journalEntry.create({
      data: {
        entryNumber,
        accountId: data.accountId,
        debit: data.debit || 0,
        credit: data.credit || 0,
        description: data.description,
        referenceType: data.referenceType,
        referenceId: data.referenceId,
      },
      include: {
        account: {
          select: {
            code: true,
            name: true,
            type: true,
          },
        },
      },
    });

    // Update account balance
    await this.updateAccountBalance(data.accountId);

    return {
      ...entry,
      debit: Number(entry.debit),
      credit: Number(entry.credit),
    } as JournalEntryWithAccount;
  }

  /**
   * Create balanced journal entry (double-entry bookkeeping)
   */
  async createBalancedEntry(entries: Array<{
    accountId: string;
    debit?: number;
    credit?: number;
    description?: string;
    referenceType?: string;
    referenceId?: string;
  }>): Promise<JournalEntryWithAccount[]> {
    // Validate that debits equal credits
    const totalDebit = entries.reduce((sum, e) => sum + (e.debit || 0), 0);
    const totalCredit = entries.reduce((sum, e) => sum + (e.credit || 0), 0);

    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      throw new BadRequestException(
        `Debits (${totalDebit}) must equal credits (${totalCredit}) for balanced entry`
      );
    }

    // Create all entries
    const createdEntries: JournalEntryWithAccount[] = [];

    for (const entry of entries) {
      const created = await this.createJournalEntry(entry);
      createdEntries.push(created);
    }

    return createdEntries;
  }

  /**
   * Get journal entries with filters
   */
  async getJournalEntries(filters: {
    accountId?: string;
    startDate?: string;
    endDate?: string;
    referenceType?: string;
    referenceId?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    data: JournalEntryWithAccount[];
    meta: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }> {
    const where: Prisma.JournalEntryWhereInput = {};

    if (filters.accountId) {
      where.accountId = filters.accountId;
    }

    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.createdAt.lte = new Date(filters.endDate);
      }
    }

    if (filters.referenceType) {
      where.referenceType = filters.referenceType;
    }

    if (filters.referenceId) {
      where.referenceId = filters.referenceId;
    }

    const page = filters.page || 1;
    const limit = filters.limit || 50;

    const [data, total] = await Promise.all([
      this.prisma.journalEntry.findMany({
        where,
        include: {
          account: {
            select: {
              code: true,
              name: true,
              type: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.journalEntry.count({ where }),
    ]);

    return {
      data: data.map(e => ({
        ...e,
        debit: Number(e.debit),
        credit: Number(e.credit),
      })) as JournalEntryWithAccount[],
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get journal entry by ID
   */
  async getJournalEntryById(id: string): Promise<JournalEntryWithAccount> {
    const entry = await this.prisma.journalEntry.findUnique({
      where: { id },
      include: {
        account: {
          select: {
            code: true,
            name: true,
            type: true,
          },
        },
      },
    });

    if (!entry) {
      throw new NotFoundException(`Journal entry with ID ${id} not found`);
    }

    return {
      ...entry,
      debit: Number(entry.debit),
      credit: Number(entry.credit),
    } as JournalEntryWithAccount;
  }

  /**
   * Get journal entry by entry number
   */
  async getJournalEntryByNumber(entryNumber: string): Promise<JournalEntryWithAccount> {
    const entry = await this.prisma.journalEntry.findUnique({
      where: { entryNumber },
      include: {
        account: {
          select: {
            code: true,
            name: true,
            type: true,
          },
        },
      },
    });

    if (!entry) {
      throw new NotFoundException(`Journal entry with number ${entryNumber} not found`);
    }

    return {
      ...entry,
      debit: Number(entry.debit),
      credit: Number(entry.credit),
    } as JournalEntryWithAccount;
  }

  /**
   * Delete journal entry
   */
  async deleteJournalEntry(id: string): Promise<void> {
    const entry = await this.prisma.journalEntry.findUnique({
      where: { id },
    });

    if (!entry) {
      throw new NotFoundException(`Journal entry with ID ${id} not found`);
    }

    await this.prisma.journalEntry.delete({
      where: { id },
    });

    // Update account balance
    await this.updateAccountBalance(entry.accountId);
  }

  // ============================================
  // GENERAL LEDGER
  // ============================================

  /**
   * Get general ledger for an account
   */
  async getGeneralLedger(
    accountId: string,
    startDate?: string,
    endDate?: string,
  ): Promise<{
    account: {
      code: string;
      name: string;
      type: string;
    };
    openingBalance: number;
    entries: Array<{
      id: string;
      entryNumber: string;
      date: Date;
      description: string | null;
      debit: number;
      credit: number;
      balance: number;
    }>;
    closingBalance: number;
    period: {
      start: Date;
      end: Date;
    };
  }> {
    const account = await this.prisma.account.findUnique({
      where: { id: accountId },
      select: {
        code: true,
        name: true,
        type: true,
      },
    });

    if (!account) {
      throw new NotFoundException(`Account with ID ${accountId} not found`);
    }

    const where: Prisma.JournalEntryWhereInput = { accountId };

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const entries = await this.prisma.journalEntry.findMany({
      where,
      orderBy: { createdAt: 'asc' },
    });

    // Calculate opening balance (all entries before start date)
    let openingBalance = 0;
    if (startDate) {
      const priorEntries = await this.prisma.journalEntry.findMany({
        where: {
          accountId,
          createdAt: { lt: new Date(startDate) },
        },
      });

      openingBalance = priorEntries.reduce((sum, e) => {
        if (account.type === 'asset' || account.type === 'expense') {
          return sum + Number(e.debit) - Number(e.credit);
        }
        return sum + Number(e.credit) - Number(e.debit);
      }, 0);
    }

    // Calculate running balance for each entry
    let runningBalance = openingBalance;
    const entriesWithBalance = entries.map(entry => {
      if (account.type === 'asset' || account.type === 'expense') {
        runningBalance += Number(entry.debit) - Number(entry.credit);
      } else {
        runningBalance += Number(entry.credit) - Number(entry.debit);
      }

      return {
        id: entry.id,
        entryNumber: entry.entryNumber,
        date: entry.createdAt,
        description: entry.description,
        debit: Number(entry.debit),
        credit: Number(entry.credit),
        balance: runningBalance,
      };
    });

    const periodStart = startDate ? new Date(startDate) : entries[0]?.createdAt || new Date();
    const periodEnd = endDate ? new Date(endDate) : new Date();

    return {
      account,
      openingBalance,
      entries: entriesWithBalance,
      closingBalance: runningBalance,
      period: {
        start: periodStart,
        end: periodEnd,
      },
    };
  }

  /**
   * Get trial balance
   */
  async getTrialBalance(asOfDate?: string): Promise<TrialBalance> {
    const accounts = await this.prisma.account.findMany({
      where: { isActive: true },
      include: {
        journalEntries: asOfDate ? {
          where: {
            createdAt: { lte: new Date(asOfDate) },
          },
        } : true,
      },
    });

    const accountBalances = accounts.map(account => {
      const totalDebit = account.journalEntries.reduce((sum, e) => sum + Number(e.debit), 0);
      const totalCredit = account.journalEntries.reduce((sum, e) => sum + Number(e.credit), 0);
      
      let balance = 0;
      if (account.type === 'asset' || account.type === 'expense') {
        balance = totalDebit - totalCredit;
      } else {
        balance = totalCredit - totalDebit;
      }

      return {
        code: account.code,
        name: account.name,
        type: account.type,
        debit: totalDebit,
        credit: totalCredit,
        balance,
      };
    });

    const totalDebit = accountBalances.reduce((sum, a) => sum + a.debit, 0);
    const totalCredit = accountBalances.reduce((sum, a) => sum + a.credit, 0);

    return {
      accounts: accountBalances.filter(a => a.balance !== 0),
      totals: {
        totalDebit,
        totalCredit,
        difference: totalDebit - totalCredit,
      },
    };
  }

  // ============================================
  // FINANCIAL STATEMENTS
  // ============================================

  /**
   * Generate Income Statement (Profit & Loss)
   */
  async getIncomeStatement(
    startDate: string,
    endDate: string,
  ): Promise<IncomeStatement> {
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Get revenue accounts
    const revenueAccounts = await this.prisma.account.findMany({
      where: {
        type: 'revenue',
        isActive: true,
      },
      include: {
        journalEntries: {
          where: {
            createdAt: {
              gte: start,
              lte: end,
            },
          },
        },
      },
    });

    // Get expense accounts
    const expenseAccounts = await this.prisma.account.findMany({
      where: {
        type: 'expense',
        isActive: true,
      },
      include: {
        journalEntries: {
          where: {
            createdAt: {
              gte: start,
              lte: end,
            },
          },
        },
      },
    });

    // Calculate revenue totals
    const revenueAccountsList = revenueAccounts.map(account => {
      const amount = account.journalEntries.reduce((sum, e) => {
        // Revenue accounts have credit balance
        return sum + Number(e.credit) - Number(e.debit);
      }, 0);

      return {
        code: account.code,
        name: account.name,
        amount,
      };
    });

    const totalRevenue = revenueAccountsList.reduce((sum, a) => sum + a.amount, 0);

    // Calculate expense totals
    const expenseAccountsList = expenseAccounts.map(account => {
      const amount = account.journalEntries.reduce((sum, e) => {
        // Expense accounts have debit balance
        return sum + Number(e.debit) - Number(e.credit);
      }, 0);

      return {
        code: account.code,
        name: account.name,
        amount,
      };
    });

    const totalExpenses = expenseAccountsList.reduce((sum, a) => sum + a.amount, 0);

    return {
      revenue: {
        total: totalRevenue,
        accounts: revenueAccountsList.filter(a => a.amount !== 0),
      },
      expenses: {
        total: totalExpenses,
        accounts: expenseAccountsList.filter(a => a.amount !== 0),
      },
      netIncome: totalRevenue - totalExpenses,
      period: { start, end },
    };
  }

  /**
   * Generate Balance Sheet
   */
  async getBalanceSheet(asOfDate: string): Promise<BalanceSheet> {
    const date = new Date(asOfDate);

    // Get all asset, liability, and equity accounts
    const [assetAccounts, liabilityAccounts, equityAccounts] = await Promise.all([
      this.prisma.account.findMany({
        where: { type: 'asset', isActive: true },
        include: {
          journalEntries: {
            where: { createdAt: { lte: date } },
          },
        },
      }),
      this.prisma.account.findMany({
        where: { type: 'liability', isActive: true },
        include: {
          journalEntries: {
            where: { createdAt: { lte: date } },
          },
        },
      }),
      this.prisma.account.findMany({
        where: { type: 'equity', isActive: true },
        include: {
          journalEntries: {
            where: { createdAt: { lte: date } },
          },
        },
      }),
    ]);

    // Helper to calculate balance and categorize
    const processAccounts = (accounts: any[]) => {
      const current: any[] = [];
      const nonCurrent: any[] = [];

      for (const account of accounts) {
        const balance = account.journalEntries.reduce((sum: number, e: any) => {
          return sum + Number(e.debit) - Number(e.credit);
        }, 0);

        const accountData = {
          code: account.code,
          name: account.name,
          amount: balance,
        };

        // Simple categorization based on account code
        // Current assets: 1000-1999, Non-current: 2000+
        // This is simplified - real implementation would have proper categorization
        if (parseInt(account.code) < 2000) {
          current.push(accountData);
        } else {
          nonCurrent.push(accountData);
        }
      }

      return {
        current: {
          total: current.reduce((sum, a) => sum + a.amount, 0),
          accounts: current.filter(a => a.amount !== 0),
        },
        nonCurrent: {
          total: nonCurrent.reduce((sum, a) => sum + a.amount, 0),
          accounts: nonCurrent.filter(a => a.amount !== 0),
        },
        total: current.reduce((sum, a) => sum + a.amount, 0) + 
               nonCurrent.reduce((sum, a) => sum + a.amount, 0),
      };
    };

    const assets = processAccounts(assetAccounts);
    const liabilities = processAccounts(liabilityAccounts);
    
    const equityAccountsList = equityAccounts.map(account => {
      const balance = account.journalEntries.reduce((sum, e) => {
        // Equity accounts have credit balance
        return sum + Number(e.credit) - Number(e.debit);
      }, 0);

      return {
        code: account.code,
        name: account.name,
        amount: balance,
      };
    });

    // Add net income to equity
    const netIncome = await this.getNetIncomeToDate(date);
    equityAccountsList.push({
      code: '3999',
      name: 'Net Income (Current Period)',
      amount: netIncome,
    });

    const equity = {
      total: equityAccountsList.reduce((sum, a) => sum + a.amount, 0),
      accounts: equityAccountsList.filter(a => a.amount !== 0),
    };

    return {
      assets,
      liabilities,
      equity,
      totalLiabilitiesAndEquity: liabilities.total + equity.total,
      asOf: date,
    };
  }

  /**
   * Generate Cash Flow Statement
   */
  async getCashFlowStatement(
    startDate: string,
    endDate: string,
  ): Promise<CashFlowStatement> {
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Get net income
    const incomeStatement = await this.getIncomeStatement(startDate, endDate);
    const netIncome = incomeStatement.netIncome;

    // Get cash account entries
    const cashAccounts = await this.prisma.account.findMany({
      where: {
        type: 'asset',
        isActive: true,
        code: { startsWith: '10' }, // Cash accounts typically start with 10
      },
      include: {
        journalEntries: {
          where: {
            createdAt: {
              gte: start,
              lte: end,
            },
          },
        },
      },
    });

    // Calculate cash from operations (simplified)
    const operatingCashFlow = cashAccounts.reduce((sum, account) => {
      return sum + account.journalEntries.reduce((s, e) => s + Number(e.debit) - Number(e.credit), 0);
    }, 0);

    // Opening cash balance
    const openingCash = await this.getCashBalanceBeforeDate(startDate);

    return {
      operatingActivities: {
        netIncome,
        adjustments: [
          { description: 'Depreciation & Amortization', amount: 0 },
          { description: 'Changes in Working Capital', amount: 0 },
        ],
        netCash: operatingCashFlow,
      },
      investingActivities: {
        total: 0,
        items: [],
      },
      financingActivities: {
        total: 0,
        items: [],
      },
      netChangeInCash: operatingCashFlow,
      openingCash,
      closingCash: openingCash + operatingCashFlow,
      period: { start, end },
    };
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  private buildAccountTree(accounts: any[], parentId: string | null = null): any[] {
    const result: any[] = [];
    
    for (const account of accounts) {
      if (account.parentId === parentId) {
        const children = this.buildAccountTree(accounts, account.id);
        result.push({
          ...account,
          children,
          hasChildren: children.length > 0,
        });
      }
    }
    
    return result;
  }

  private async getDescendantAccountIds(accountId: string): Promise<string[]> {
    const children = await this.prisma.account.findMany({
      where: { parentId: accountId },
      select: { id: true },
    });

    const ids = children.map(c => c.id);
    
    for (const child of children) {
      const descendants = await this.getDescendantAccountIds(child.id);
      ids.push(...descendants);
    }

    return ids;
  }

  private async deactivateAccountAndChildren(accountId: string): Promise<void> {
    await this.prisma.account.update({
      where: { id: accountId },
      data: { isActive: false },
    });

    const children = await this.prisma.account.findMany({
      where: { parentId: accountId },
      select: { id: true },
    });

    for (const child of children) {
      await this.deactivateAccountAndChildren(child.id);
    }
  }

  private async generateEntryNumber(): Promise<string> {
    const prefix = 'JE';
    const date = new Date().toISOString().split('T')[0].replace(/-/g, '');
    
    const lastEntry = await this.prisma.journalEntry.findFirst({
      where: {
        entryNumber: {
          startsWith: `${prefix}${date}`,
        },
      },
      orderBy: { entryNumber: 'desc' },
    });

    let sequence = 1;
    if (lastEntry) {
      const lastSeq = parseInt(lastEntry.entryNumber.slice(-4));
      sequence = lastSeq + 1;
    }

    return `${prefix}${date}${String(sequence).padStart(4, '0')}`;
  }

  private async updateAccountBalance(accountId: string): Promise<void> {
    const account = await this.prisma.account.findUnique({
      where: { id: accountId },
      include: { journalEntries: true },
    });

    if (!account) return;

    const totalDebit = account.journalEntries.reduce((sum, e) => sum + Number(e.debit), 0);
    const totalCredit = account.journalEntries.reduce((sum, e) => sum + Number(e.credit), 0);

    let balance = 0;
    if (account.type === 'asset' || account.type === 'expense') {
      balance = totalDebit - totalCredit;
    } else {
      balance = totalCredit - totalDebit;
    }

    await this.prisma.account.update({
      where: { id: accountId },
      data: { balance },
    });
  }

  private async getNetIncomeToDate(date: Date): Promise<number> {
    const startOfYear = new Date(date.getFullYear(), 0, 1);
    
    const [revenueAccounts, expenseAccounts] = await Promise.all([
      this.prisma.account.findMany({
        where: { type: 'revenue', isActive: true },
        include: {
          journalEntries: {
            where: {
              createdAt: {
                gte: startOfYear,
                lte: date,
              },
            },
          },
        },
      }),
      this.prisma.account.findMany({
        where: { type: 'expense', isActive: true },
        include: {
          journalEntries: {
            where: {
              createdAt: {
                gte: startOfYear,
                lte: date,
              },
            },
          },
        },
      }),
    ]);

    const totalRevenue = revenueAccounts.reduce((sum, acc) => {
      return sum + acc.journalEntries.reduce((s, e) => s + Number(e.credit) - Number(e.debit), 0);
    }, 0);

    const totalExpenses = expenseAccounts.reduce((sum, acc) => {
      return sum + acc.journalEntries.reduce((s, e) => s + Number(e.debit) - Number(e.credit), 0);
    }, 0);

    return totalRevenue - totalExpenses;
  }

  private async getCashBalanceBeforeDate(date: string): Promise<number> {
    const cashAccounts = await this.prisma.account.findMany({
      where: {
        type: 'asset',
        isActive: true,
        code: { startsWith: '10' },
      },
      include: {
        journalEntries: {
          where: {
            createdAt: { lt: new Date(date) },
          },
        },
      },
    });

    return cashAccounts.reduce((sum, account) => {
      return sum + account.journalEntries.reduce((s, e) => s + Number(e.debit) - Number(e.credit), 0);
    }, 0);
  }

  /**
   * Create default chart of accounts
   */
  async createDefaultChartOfAccounts(): Promise<void> {
    const defaultAccounts = [
      // Assets (1000-1999)
      { code: '1000', name: 'Cash', type: 'asset' as const },
      { code: '1010', name: 'Cash on Hand', type: 'asset' as const, parentId: '1000' },
      { code: '1020', name: 'Petty Cash', type: 'asset' as const, parentId: '1000' },
      { code: '1100', name: 'Bank Accounts', type: 'asset' as const },
      { code: '1110', name: 'Checking Account', type: 'asset' as const, parentId: '1100' },
      { code: '1120', name: 'Savings Account', type: 'asset' as const, parentId: '1100' },
      { code: '1200', name: 'Accounts Receivable', type: 'asset' as const },
      { code: '1300', name: 'Inventory', type: 'asset' as const },
      { code: '1310', name: 'Products Inventory', type: 'asset' as const, parentId: '1300' },
      { code: '1320', name: 'Parts Inventory', type: 'asset' as const, parentId: '1300' },
      { code: '1400', name: 'Fixed Assets', type: 'asset' as const },
      { code: '1410', name: 'Equipment', type: 'asset' as const, parentId: '1400' },
      { code: '1420', name: 'Furniture & Fixtures', type: 'asset' as const, parentId: '1400' },
      { code: '1430', name: 'Vehicles', type: 'asset' as const, parentId: '1400' },

      // Liabilities (2000-2999)
      { code: '2000', name: 'Accounts Payable', type: 'liability' as const },
      { code: '2100', name: 'Short-term Loans', type: 'liability' as const },
      { code: '2200', name: 'Long-term Loans', type: 'liability' as const },
      { code: '2300', name: 'Tax Payable', type: 'liability' as const },
      { code: '2310', name: 'Sales Tax Payable', type: 'liability' as const, parentId: '2300' },
      { code: '2320', name: 'Income Tax Payable', type: 'liability' as const, parentId: '2300' },

      // Equity (3000-3999)
      { code: '3000', name: 'Owner\'s Equity', type: 'equity' as const },
      { code: '3100', name: 'Capital', type: 'equity' as const, parentId: '3000' },
      { code: '3200', name: 'Retained Earnings', type: 'equity' as const, parentId: '3000' },
      { code: '3300', name: 'Current Year Earnings', type: 'equity' as const, parentId: '3000' },

      // Revenue (4000-4999)
      { code: '4000', name: 'Revenue', type: 'revenue' as const },
      { code: '4100', name: 'Product Sales', type: 'revenue' as const, parentId: '4000' },
      { code: '4110', name: 'Laptop Sales', type: 'revenue' as const, parentId: '4100' },
      { code: '4120', name: 'Desktop Sales', type: 'revenue' as const, parentId: '4100' },
      { code: '4130', name: 'Component Sales', type: 'revenue' as const, parentId: '4100' },
      { code: '4140', name: 'Peripheral Sales', type: 'revenue' as const, parentId: '4100' },
      { code: '4200', name: 'Service Revenue', type: 'revenue' as const, parentId: '4000' },
      { code: '4210', name: 'Repair Services', type: 'revenue' as const, parentId: '4200' },
      { code: '4220', name: 'Installation Services', type: 'revenue' as const, parentId: '4200' },
      { code: '4300', name: 'Other Income', type: 'revenue' as const, parentId: '4000' },

      // Expenses (5000-5999)
      { code: '5000', name: 'Expenses', type: 'expense' as const },
      { code: '5100', name: 'Cost of Goods Sold', type: 'expense' as const, parentId: '5000' },
      { code: '5200', name: 'Operating Expenses', type: 'expense' as const, parentId: '5000' },
      { code: '5210', name: 'Rent Expense', type: 'expense' as const, parentId: '5200' },
      { code: '5220', name: 'Utilities', type: 'expense' as const, parentId: '5200' },
      { code: '5230', name: 'Salaries & Wages', type: 'expense' as const, parentId: '5200' },
      { code: '5240', name: 'Marketing & Advertising', type: 'expense' as const, parentId: '5200' },
      { code: '5250', name: 'Office Supplies', type: 'expense' as const, parentId: '5200' },
      { code: '5260', name: 'Insurance', type: 'expense' as const, parentId: '5200' },
      { code: '5300', name: 'Depreciation Expense', type: 'expense' as const, parentId: '5000' },
    ];

    // Create accounts in order (parents first)
    for (const accountData of defaultAccounts) {
      const existing = await this.prisma.account.findUnique({
        where: { code: accountData.code },
      });

      if (!existing) {
        await this.prisma.account.create({
          data: accountData,
        });
      }
    }
  }
}
