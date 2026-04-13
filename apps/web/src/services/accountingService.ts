import api from './api';

// ============================================
// TYPES
// ============================================

export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';

export interface Account {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  parentId?: string;
  balance: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  parent?: Account;
  children?: Account[];
  journalEntries?: JournalEntry[];
}

export interface AccountTree extends Account {
  hasChildren: boolean;
  children: AccountTree[];
}

export interface CreateAccountDto {
  code: string;
  name: string;
  type: AccountType;
  parentId?: string;
  balance?: number;
}

export interface UpdateAccountDto {
  name?: string;
  type?: AccountType;
  parentId?: string;
  isActive?: boolean;
}

export interface JournalEntry {
  id: string;
  entryNumber: string;
  accountId: string;
  debit: number;
  credit: number;
  description: string | null;
  referenceType: string | null;
  referenceId: string | null;
  createdAt: string;
  account: {
    code: string;
    name: string;
    type: string;
  };
}

export interface JournalEntryFilters {
  accountId?: string;
  startDate?: string;
  endDate?: string;
  referenceType?: string;
  referenceId?: string;
  page?: number;
  limit?: number;
}

export interface JournalEntryResponse {
  data: JournalEntry[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CreateJournalEntryDto {
  accountId: string;
  debit?: number;
  credit?: number;
  description?: string;
  referenceType?: string;
  referenceId?: string;
}

export interface GeneralLedgerEntry {
  id: string;
  entryNumber: string;
  date: string;
  description: string | null;
  debit: number;
  credit: number;
  balance: number;
}

export interface GeneralLedger {
  account: {
    code: string;
    name: string;
    type: string;
  };
  openingBalance: number;
  entries: GeneralLedgerEntry[];
  closingBalance: number;
  period: {
    start: string;
    end: string;
  };
}

export interface TrialBalanceAccount {
  code: string;
  name: string;
  type: string;
  debit: number;
  credit: number;
  balance: number;
}

export interface TrialBalance {
  accounts: TrialBalanceAccount[];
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
    start: string;
    end: string;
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
  asOf: string;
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
    start: string;
    end: string;
  };
}

export interface FinancialSummary {
  trialBalance: {
    totalAssets: number;
    totalLiabilities: number;
    isBalanced: boolean;
  };
  incomeStatement: {
    revenue: number;
    expenses: number;
    netIncome: number;
    profitMargin: number;
  };
  period: {
    start: string;
    end: string;
  };
}

// ============================================
// SERVICE
// ============================================

export const accountingService = {
  // ============================================
  // CHART OF ACCOUNTS
  // ============================================

  /**
   * Get chart of accounts (tree structure)
   */
  async getChartOfAccounts(includeInactive: boolean = false): Promise<AccountTree[]> {
    const response = await api.get('/accounting/accounts', {
      params: { includeInactive },
    });
    return response.data;
  },

  /**
   * Search accounts
   */
  async searchAccounts(query: string): Promise<Account[]> {
    const response = await api.get('/accounting/accounts/search', {
      params: { q: query },
    });
    return response.data;
  },

  /**
   * Get accounts by type
   */
  async getAccountsByType(type: AccountType): Promise<Account[]> {
    const response = await api.get(`/accounting/accounts/type/${type}`);
    return response.data;
  },

  /**
   * Get account by ID
   */
  async getAccount(id: string): Promise<Account> {
    const response = await api.get(`/accounting/accounts/${id}`);
    return response.data;
  },

  /**
   * Create new account
   */
  async createAccount(data: CreateAccountDto): Promise<Account> {
    const response = await api.post('/accounting/accounts', data);
    return response.data;
  },

  /**
   * Update account
   */
  async updateAccount(id: string, data: UpdateAccountDto): Promise<Account> {
    const response = await api.put(`/accounting/accounts/${id}`, data);
    return response.data;
  },

  /**
   * Delete (deactivate) account
   */
  async deleteAccount(id: string): Promise<void> {
    await api.delete(`/accounting/accounts/${id}`);
  },

  /**
   * Initialize default chart of accounts
   */
  async initializeDefaultAccounts(): Promise<{ message: string }> {
    const response = await api.post('/accounting/accounts/initialize');
    return response.data;
  },

  // ============================================
  // JOURNAL ENTRIES
  // ============================================

  /**
   * Get journal entries with pagination
   */
  async getJournalEntries(filters?: JournalEntryFilters): Promise<JournalEntryResponse> {
    const response = await api.get('/accounting/journal-entries', { params: filters });
    return response.data;
  },

  /**
   * Get journal entry by ID
   */
  async getJournalEntry(id: string): Promise<JournalEntry> {
    const response = await api.get(`/accounting/journal-entries/${id}`);
    return response.data;
  },

  /**
   * Get journal entry by entry number
   */
  async getJournalEntryByNumber(entryNumber: string): Promise<JournalEntry> {
    const response = await api.get(`/accounting/journal-entries/number/${entryNumber}`);
    return response.data;
  },

  /**
   * Create single journal entry
   */
  async createJournalEntry(data: CreateJournalEntryDto): Promise<JournalEntry> {
    const response = await api.post('/accounting/journal-entries', data);
    return response.data;
  },

  /**
   * Create balanced journal entries (double-entry bookkeeping)
   */
  async createBalancedEntry(
    entries: Array<{
      accountId: string;
      debit?: number;
      credit?: number;
      description?: string;
      referenceType?: string;
      referenceId?: string;
    }>,
  ): Promise<JournalEntry[]> {
    const response = await api.post('/accounting/journal-entries/balanced', { entries });
    return response.data;
  },

  /**
   * Delete journal entry
   */
  async deleteJournalEntry(id: string): Promise<void> {
    await api.delete(`/accounting/journal-entries/${id}`);
  },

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
  ): Promise<GeneralLedger> {
    const response = await api.get(`/accounting/ledger/${accountId}`, {
      params: { startDate, endDate },
    });
    return response.data;
  },

  /**
   * Get trial balance
   */
  async getTrialBalance(asOfDate?: string): Promise<TrialBalance> {
    const response = await api.get('/accounting/trial-balance', {
      params: { asOfDate },
    });
    return response.data;
  },

  // ============================================
  // FINANCIAL STATEMENTS
  // ============================================

  /**
   * Get income statement (Profit & Loss)
   */
  async getIncomeStatement(startDate: string, endDate: string): Promise<IncomeStatement> {
    const response = await api.get('/accounting/financials/income-statement', {
      params: { startDate, endDate },
    });
    return response.data;
  },

  /**
   * Get balance sheet
   */
  async getBalanceSheet(asOfDate: string): Promise<BalanceSheet> {
    const response = await api.get('/accounting/financials/balance-sheet', {
      params: { asOfDate },
    });
    return response.data;
  },

  /**
   * Get cash flow statement
   */
  async getCashFlowStatement(startDate: string, endDate: string): Promise<CashFlowStatement> {
    const response = await api.get('/accounting/financials/cash-flow', {
      params: { startDate, endDate },
    });
    return response.data;
  },

  /**
   * Get financial summary dashboard
   */
  async getFinancialSummary(): Promise<FinancialSummary> {
    const response = await api.get('/accounting/financials/summary');
    return response.data;
  },

  // ============================================
  // QUICK TRANSACTIONS
  // ============================================

  /**
   * Record a sale transaction
   */
  async recordSale(data: {
    amount: number;
    cashAccountId: string;
    revenueAccountId: string;
    taxAmount?: number;
    taxAccountId?: string;
    description?: string;
    referenceType?: string;
    referenceId?: string;
  }): Promise<JournalEntry[]> {
    const response = await api.post('/accounting/quick/sale', data);
    return response.data;
  },

  /**
   * Record an expense transaction
   */
  async recordExpense(data: {
    amount: number;
    expenseAccountId: string;
    cashAccountId: string;
    description?: string;
    referenceType?: string;
    referenceId?: string;
  }): Promise<JournalEntry[]> {
    const response = await api.post('/accounting/quick/expense', data);
    return response.data;
  },

  /**
   * Record a transfer between accounts
   */
  async recordTransfer(data: {
    amount: number;
    fromAccountId: string;
    toAccountId: string;
    description?: string;
  }): Promise<JournalEntry[]> {
    const response = await api.post('/accounting/quick/transfer', data);
    return response.data;
  },
};
