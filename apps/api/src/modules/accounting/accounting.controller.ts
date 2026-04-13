import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Query,
  Param,
  UseGuards,
  BadRequestException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AccountingService } from './accounting.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiQuery, ApiBearerAuth, ApiBody } from '@nestjs/swagger';

@ApiTags('Accounting')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('accounting')
export class AccountingController {
  constructor(private readonly accountingService: AccountingService) {}

  // ============================================
  // CHART OF ACCOUNTS
  // ============================================

  @Get('accounts')
  @ApiOperation({ summary: 'Get chart of accounts' })
  @ApiQuery({ name: 'includeInactive', required: false, type: Boolean })
  async getChartOfAccounts(@Query('includeInactive') includeInactive?: string) {
    const include = includeInactive === 'true';
    return this.accountingService.getChartOfAccounts(include);
  }

  @Get('accounts/search')
  @ApiOperation({ summary: 'Search accounts' })
  @ApiQuery({ name: 'q', required: true })
  async searchAccounts(@Query('q') query: string) {
    return this.accountingService.searchAccounts(query);
  }

  @Get('accounts/type/:type')
  @ApiOperation({ summary: 'Get accounts by type' })
  async getAccountsByType(@Param('type') type: string) {
    const validTypes = ['asset', 'liability', 'equity', 'revenue', 'expense'];
    if (!validTypes.includes(type.toLowerCase())) {
      throw new BadRequestException(`Invalid account type. Must be one of: ${validTypes.join(', ')}`);
    }
    return this.accountingService.getAccountsByType(type.toLowerCase());
  }

  @Get('accounts/:id')
  @ApiOperation({ summary: 'Get account by ID' })
  async getAccount(@Param('id') id: string) {
    return this.accountingService.getAccountById(id);
  }

  @Post('accounts')
  @ApiOperation({ summary: 'Create new account' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['code', 'name', 'type'],
      properties: {
        code: { type: 'string', example: '1100' },
        name: { type: 'string', example: 'Bank Account' },
        type: { type: 'string', enum: ['asset', 'liability', 'equity', 'revenue', 'expense'] },
        parentId: { type: 'string', example: '1000' },
        balance: { type: 'number', example: 0 },
      },
    },
  })
  async createAccount(
    @Body()
    body: {
      code: string;
      name: string;
      type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
      parentId?: string;
      balance?: number;
    },
  ) {
    return this.accountingService.createAccount(body);
  }

  @Put('accounts/:id')
  @ApiOperation({ summary: 'Update account' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        type: { type: 'string', enum: ['asset', 'liability', 'equity', 'revenue', 'expense'] },
        parentId: { type: 'string' },
        isActive: { type: 'boolean' },
      },
    },
  })
  async updateAccount(
    @Param('id') id: string,
    @Body()
    body: {
      name?: string;
      type?: string;
      parentId?: string;
      isActive?: boolean;
    },
  ) {
    return this.accountingService.updateAccount(id, body);
  }

  @Delete('accounts/:id')
  @ApiOperation({ summary: 'Delete (deactivate) account' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteAccount(@Param('id') id: string) {
    await this.accountingService.deleteAccount(id);
  }

  @Post('accounts/initialize')
  @ApiOperation({ summary: 'Initialize default chart of accounts' })
  async initializeDefaultAccounts() {
    await this.accountingService.createDefaultChartOfAccounts();
    return { message: 'Default chart of accounts created successfully' };
  }

  // ============================================
  // JOURNAL ENTRIES
  // ============================================

  @Get('journal-entries')
  @ApiOperation({ summary: 'Get journal entries' })
  @ApiQuery({ name: 'accountId', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiQuery({ name: 'referenceType', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getJournalEntries(
    @Query('accountId') accountId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('referenceType') referenceType?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.accountingService.getJournalEntries({
      accountId,
      startDate,
      endDate,
      referenceType,
      page,
      limit,
    });
  }

  @Get('journal-entries/:id')
  @ApiOperation({ summary: 'Get journal entry by ID' })
  async getJournalEntry(@Param('id') id: string) {
    return this.accountingService.getJournalEntryById(id);
  }

  @Get('journal-entries/number/:entryNumber')
  @ApiOperation({ summary: 'Get journal entry by entry number' })
  async getJournalEntryByNumber(@Param('entryNumber') entryNumber: string) {
    return this.accountingService.getJournalEntryByNumber(entryNumber);
  }

  @Post('journal-entries')
  @ApiOperation({ summary: 'Create single journal entry' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['accountId'],
      properties: {
        accountId: { type: 'string' },
        debit: { type: 'number' },
        credit: { type: 'number' },
        description: { type: 'string' },
        referenceType: { type: 'string' },
        referenceId: { type: 'string' },
      },
    },
  })
  async createJournalEntry(
    @Body()
    body: {
      accountId: string;
      debit?: number;
      credit?: number;
      description?: string;
      referenceType?: string;
      referenceId?: string;
    },
  ) {
    return this.accountingService.createJournalEntry(body);
  }

  @Post('journal-entries/balanced')
  @ApiOperation({ summary: 'Create balanced journal entries (double-entry)' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['entries'],
      properties: {
        entries: {
          type: 'array',
          items: {
            type: 'object',
            required: ['accountId'],
            properties: {
              accountId: { type: 'string' },
              debit: { type: 'number' },
              credit: { type: 'number' },
              description: { type: 'string' },
            },
          },
        },
      },
    },
  })
  async createBalancedEntry(
    @Body()
    body: {
      entries: Array<{
        accountId: string;
        debit?: number;
        credit?: number;
        description?: string;
        referenceType?: string;
        referenceId?: string;
      }>;
    },
  ) {
    return this.accountingService.createBalancedEntry(body.entries);
  }

  @Delete('journal-entries/:id')
  @ApiOperation({ summary: 'Delete journal entry' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteJournalEntry(@Param('id') id: string) {
    await this.accountingService.deleteJournalEntry(id);
  }

  // ============================================
  // GENERAL LEDGER
  // ============================================

  @Get('ledger/:accountId')
  @ApiOperation({ summary: 'Get general ledger for an account' })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  async getGeneralLedger(
    @Param('accountId') accountId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.accountingService.getGeneralLedger(accountId, startDate, endDate);
  }

  @Get('trial-balance')
  @ApiOperation({ summary: 'Get trial balance' })
  @ApiQuery({ name: 'asOfDate', required: false })
  async getTrialBalance(@Query('asOfDate') asOfDate?: string) {
    return this.accountingService.getTrialBalance(asOfDate);
  }

  // ============================================
  // FINANCIAL STATEMENTS
  // ============================================

  @Get('financials/income-statement')
  @ApiOperation({ summary: 'Generate income statement (P&L)' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  async getIncomeStatement(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.accountingService.getIncomeStatement(startDate, endDate);
  }

  @Get('financials/balance-sheet')
  @ApiOperation({ summary: 'Generate balance sheet' })
  @ApiQuery({ name: 'asOfDate', required: true })
  async getBalanceSheet(@Query('asOfDate') asOfDate: string) {
    return this.accountingService.getBalanceSheet(asOfDate);
  }

  @Get('financials/cash-flow')
  @ApiOperation({ summary: 'Generate cash flow statement' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  async getCashFlowStatement(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.accountingService.getCashFlowStatement(startDate, endDate);
  }

  @Get('financials/summary')
  @ApiOperation({ summary: 'Get financial summary dashboard' })
  async getFinancialSummary() {
    const today = new Date().toISOString().split('T')[0];
    const monthStart = new Date();
    monthStart.setDate(1);
    const monthStartStr = monthStart.toISOString().split('T')[0];

    const [trialBalance, incomeStatement] = await Promise.all([
      this.accountingService.getTrialBalance(today),
      this.accountingService.getIncomeStatement(monthStartStr, today),
    ]);

    return {
      trialBalance: {
        totalAssets: trialBalance.accounts
          .filter(a => a.type === 'asset')
          .reduce((sum, a) => sum + Math.abs(a.balance), 0),
        totalLiabilities: trialBalance.accounts
          .filter(a => a.type === 'liability')
          .reduce((sum, a) => sum + Math.abs(a.balance), 0),
        isBalanced: Math.abs(trialBalance.totals.difference) < 0.01,
      },
      incomeStatement: {
        revenue: incomeStatement.revenue.total,
        expenses: incomeStatement.expenses.total,
        netIncome: incomeStatement.netIncome,
        profitMargin: incomeStatement.revenue.total > 0
          ? (incomeStatement.netIncome / incomeStatement.revenue.total) * 100
          : 0,
      },
      period: {
        start: monthStart,
        end: new Date(),
      },
    };
  }

  // ============================================
  // QUICK ENTRIES (Common Transactions)
  // ============================================

  @Post('quick/sale')
  @ApiOperation({ summary: 'Record a sale transaction' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['amount', 'cashAccountId', 'revenueAccountId'],
      properties: {
        amount: { type: 'number' },
        cashAccountId: { type: 'string' },
        revenueAccountId: { type: 'string' },
        taxAmount: { type: 'number' },
        taxAccountId: { type: 'string' },
        description: { type: 'string' },
        referenceType: { type: 'string' },
        referenceId: { type: 'string' },
      },
    },
  })
  async recordSale(
    @Body()
    body: {
      amount: number;
      cashAccountId: string;
      revenueAccountId: string;
      taxAmount?: number;
      taxAccountId?: string;
      description?: string;
      referenceType?: string;
      referenceId?: string;
    },
  ) {
    const entries = [];

    // Debit cash/receivable
    entries.push({
      accountId: body.cashAccountId,
      debit: body.amount,
      description: body.description || 'Sale transaction',
      referenceType: body.referenceType,
      referenceId: body.referenceId,
    });

    // Credit revenue (net of tax)
    const revenueAmount = body.amount - (body.taxAmount || 0);
    entries.push({
      accountId: body.revenueAccountId,
      credit: revenueAmount,
      description: body.description || 'Sale revenue',
      referenceType: body.referenceType,
      referenceId: body.referenceId,
    });

    // Credit tax payable if applicable
    if (body.taxAmount && body.taxAccountId) {
      entries.push({
        accountId: body.taxAccountId,
        credit: body.taxAmount,
        description: 'Sales tax',
        referenceType: body.referenceType,
        referenceId: body.referenceId,
      });
    }

    return this.accountingService.createBalancedEntry(entries);
  }

  @Post('quick/expense')
  @ApiOperation({ summary: 'Record an expense transaction' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['amount', 'expenseAccountId', 'cashAccountId'],
      properties: {
        amount: { type: 'number' },
        expenseAccountId: { type: 'string' },
        cashAccountId: { type: 'string' },
        description: { type: 'string' },
        referenceType: { type: 'string' },
        referenceId: { type: 'string' },
      },
    },
  })
  async recordExpense(
    @Body()
    body: {
      amount: number;
      expenseAccountId: string;
      cashAccountId: string;
      description?: string;
      referenceType?: string;
      referenceId?: string;
    },
  ) {
    const entries = [
      {
        accountId: body.expenseAccountId,
        debit: body.amount,
        description: body.description || 'Expense transaction',
        referenceType: body.referenceType,
        referenceId: body.referenceId,
      },
      {
        accountId: body.cashAccountId,
        credit: body.amount,
        description: body.description || 'Expense payment',
        referenceType: body.referenceType,
        referenceId: body.referenceId,
      },
    ];

    return this.accountingService.createBalancedEntry(entries);
  }

  @Post('quick/transfer')
  @ApiOperation({ summary: 'Record a transfer between accounts' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['amount', 'fromAccountId', 'toAccountId'],
      properties: {
        amount: { type: 'number' },
        fromAccountId: { type: 'string' },
        toAccountId: { type: 'string' },
        description: { type: 'string' },
      },
    },
  })
  async recordTransfer(
    @Body()
    body: {
      amount: number;
      fromAccountId: string;
      toAccountId: string;
      description?: string;
    },
  ) {
    const entries = [
      {
        accountId: body.toAccountId,
        debit: body.amount,
        description: body.description || 'Account transfer',
      },
      {
        accountId: body.fromAccountId,
        credit: body.amount,
        description: body.description || 'Account transfer',
      },
    ];

    return this.accountingService.createBalancedEntry(entries);
  }
}
