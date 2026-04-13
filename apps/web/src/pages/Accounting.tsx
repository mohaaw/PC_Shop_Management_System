import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Card,
  CardContent,
  Button,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton,
  Chip,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
} from '@mui/material';
import {
  Add,
  Delete,
  Edit,
  Visibility,
  AccountBalance,
  Receipt,
  Assessment,
  TrendingUp,
  TrendingDown,
  AttachMoney,
  Download,
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  accountingService,
  type Account,
  type AccountTree,
  type JournalEntry,
  type FinancialSummary,
  type IncomeStatement,
  type BalanceSheet,
} from '../services/accountingService';
import { useAppTranslation } from '../contexts/LocaleContext';

type TabValue = 'dashboard' | 'accounts' | 'journal' | 'statements';

export default function Accounting() {
  const { t } = useAppTranslation('accounting');
  const [activeTab, setActiveTab] = useState<TabValue>('dashboard');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Data states
  const [financialSummary, setFinancialSummary] = useState<FinancialSummary | null>(null);
  const [accounts, setAccounts] = useState<AccountTree[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [incomeStatement, setIncomeStatement] = useState<IncomeStatement | null>(null);
  const [balanceSheet, setBalanceSheet] = useState<BalanceSheet | null>(null);

  // Dialog states
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const [journalDialogOpen, setJournalDialogOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [viewEntryDialogOpen, setViewEntryDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);

  // Form states
  const [accountForm, setAccountForm] = useState({
    code: '',
    name: '',
    type: 'asset' as const,
    parentId: '',
  });

  const [journalForm, setJournalForm] = useState({
    accountId: '',
    debit: '',
    credit: '',
    description: '',
    referenceType: '',
    referenceId: '',
  });

  const [statementPeriod, setStatementPeriod] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    if (activeTab === 'dashboard') {
      loadDashboard();
    } else if (activeTab === 'accounts') {
      loadAccounts();
    } else if (activeTab === 'journal') {
      loadJournalEntries();
    } else if (activeTab === 'statements') {
      loadFinancialStatements();
    }
  }, [activeTab]);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const summary = await accountingService.getFinancialSummary();
      setFinancialSummary(summary);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const loadAccounts = async () => {
    setLoading(true);
    try {
      const data = await accountingService.getChartOfAccounts();
      setAccounts(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load accounts');
    } finally {
      setLoading(false);
    }
  };

  const loadJournalEntries = async () => {
    setLoading(true);
    try {
      const response = await accountingService.getJournalEntries({ limit: 50 });
      setJournalEntries(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load journal entries');
    } finally {
      setLoading(false);
    }
  };

  const loadFinancialStatements = async () => {
    setLoading(true);
    try {
      const [income, balance] = await Promise.all([
        accountingService.getIncomeStatement(statementPeriod.startDate, statementPeriod.endDate),
        accountingService.getBalanceSheet(statementPeriod.endDate),
      ]);
      setIncomeStatement(income);
      setBalanceSheet(balance);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load financial statements');
    } finally {
      setLoading(false);
    }
  };

  const handleInitializeAccounts = async () => {
    setLoading(true);
    try {
      await accountingService.initializeDefaultAccounts();
      await loadAccounts();
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to initialize accounts');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAccount = async () => {
    try {
      await accountingService.createAccount(accountForm);
      setAccountDialogOpen(false);
      setAccountForm({ code: '', name: '', type: 'asset', parentId: '' });
      await loadAccounts();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create account');
    }
  };

  const handleCreateJournalEntry = async () => {
    try {
      const entry = {
        accountId: journalForm.accountId,
        debit: journalForm.debit ? parseFloat(journalForm.debit) : undefined,
        credit: journalForm.credit ? parseFloat(journalForm.credit) : undefined,
        description: journalForm.description,
        referenceType: journalForm.referenceType || undefined,
        referenceId: journalForm.referenceId || undefined,
      };
      await accountingService.createJournalEntry(entry);
      setJournalDialogOpen(false);
      setJournalForm({ accountId: '', debit: '', credit: '', description: '', referenceType: '', referenceId: '' });
      await loadJournalEntries();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create journal entry');
    }
  };

  const handleDeleteAccount = async (id: string) => {
    if (!confirm('Are you sure you want to deactivate this account?')) return;
    try {
      await accountingService.deleteAccount(id);
      await loadAccounts();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete account');
    }
  };

  const handleDeleteJournalEntry = async (id: string) => {
    if (!confirm('Are you sure you want to delete this journal entry?')) return;
    try {
      await accountingService.deleteJournalEntry(id);
      await loadJournalEntries();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete journal entry');
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  const getAccountTypeName = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  const getAccountTypeColor = (type: string) => {
    const colors: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
      asset: 'primary',
      liability: 'error',
      equity: 'info',
      revenue: 'success',
      expense: 'warning',
    };
    return colors[type] || 'default';
  };

  // Render dashboard tab
  const renderDashboard = () => {
    if (!financialSummary) {
      return (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography color="text.secondary">{t('messages.loading')}</Typography>
        </Paper>
      );
    }

    const chartData = [
      { name: t('dashboard.revenue'), value: financialSummary.incomeStatement.revenue },
      { name: t('dashboard.expenses'), value: financialSummary.incomeStatement.expenses },
      { name: t('dashboard.netIncome'), value: financialSummary.incomeStatement.netIncome },
    ];

    return (
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <AttachMoney sx={{ color: 'success.main', mr: 1 }} />
                <Typography color="text.secondary" variant="body2">
                  {t('dashboard.totalRevenue')}
                </Typography>
              </Box>
              <Typography variant="h4">{formatCurrency(financialSummary.incomeStatement.revenue)}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <TrendingDown sx={{ color: 'error.main', mr: 1 }} />
                <Typography color="text.secondary" variant="body2">
                  {t('dashboard.totalExpenses')}
                </Typography>
              </Box>
              <Typography variant="h4">{formatCurrency(financialSummary.incomeStatement.expenses)}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <TrendingUp sx={{ color: financialSummary.incomeStatement.netIncome >= 0 ? 'success.main' : 'error.main', mr: 1 }} />
                <Typography color="text.secondary" variant="body2">
                  {t('dashboard.netIncome')}
                </Typography>
              </Box>
              <Typography variant="h4" color={financialSummary.incomeStatement.netIncome >= 0 ? 'success.main' : 'error.main'}>
                {formatCurrency(financialSummary.incomeStatement.netIncome)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Assessment sx={{ color: 'info.main', mr: 1 }} />
                <Typography color="text.secondary" variant="body2">
                  {t('dashboard.profitMargin')}
                </Typography>
              </Box>
              <Typography variant="h4">{formatNumber(financialSummary.incomeStatement.profitMargin)}%</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              {t('dashboard.financialOverview')}
            </Typography>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value: any) => formatCurrency(value as number)} />
                <Legend />
                <Bar dataKey="value" fill="#1976d2" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              {t('statements.balanceSheet')}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', height: 250 }}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h5" color="primary.main">
                  {formatCurrency(financialSummary.trialBalance.totalAssets)}
                </Typography>
                <Typography color="text.secondary">{t('dashboard.totalAssets')}</Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h5" color="error.main">
                  {formatCurrency(financialSummary.trialBalance.totalLiabilities)}
                </Typography>
                <Typography color="text.secondary">{t('dashboard.totalLiabilities')}</Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Chip
                  label={financialSummary.trialBalance.isBalanced ? t('journal.balanced') : t('journal.unbalanced')}
                  color={financialSummary.trialBalance.isBalanced ? 'success' : 'error'}
                />
                <Typography color="text.secondary" sx={{ mt: 1 }}>{t('journal.trialBalance')}</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    );
  };

  // Render accounts tab
  const renderAccounts = () => {
    const renderAccountTree = (accounts: AccountTree[], level: number = 0) => {
      return accounts.map((account) => (
        <TableRow key={account.id} sx={{ backgroundColor: level > 0 ? 'action.hover' : 'inherit' }}>
          <TableCell sx={{ pl: level * 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {account.hasChildren && <Box sx={{ width: 20 }} />}
              <Typography variant="body2" fontWeight={level === 0 ? 'bold' : 'normal'}>
                {account.code}
              </Typography>
              <Typography variant="body2" sx={{ ml: 1 }}>
                {account.name}
              </Typography>
            </Box>
          </TableCell>
          <TableCell>
            <Chip label={getAccountTypeName(account.type)} size="small" color={getAccountTypeColor(account.type)} />
          </TableCell>
          <TableCell align="right">{formatCurrency(account.balance)}</TableCell>
          <TableCell align="center">
            <Chip
              label={account.isActive ? t('common.active') : t('common.inactive')}
              size="small"
              color={account.isActive ? 'success' : 'default'}
            />
          </TableCell>
          <TableCell align="right">
            <IconButton size="small" onClick={() => { setSelectedAccount(account); setAccountDialogOpen(true); }}>
              <Edit fontSize="small" />
            </IconButton>
            <IconButton size="small" onClick={() => handleDeleteAccount(account.id)}>
              <Delete fontSize="small" color="error" />
            </IconButton>
          </TableCell>
        </TableRow>
      ));
    };

    return (
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">{t('accounts.title')}</Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={handleInitializeAccounts}
                  disabled={accounts.length > 0 || loading}
                >
                  {t('accounts.initializeAccounts')}
                </Button>
                <Button variant="contained" startIcon={<Add />} onClick={() => setAccountDialogOpen(true)}>
                  {t('accounts.addAccount')}
                </Button>
              </Box>
            </Box>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('accounts.title')}</TableCell>
                      <TableCell>{t('accounts.type')}</TableCell>
                      <TableCell align="right">{t('accounts.balance')}</TableCell>
                      <TableCell align="center">{t('common.status')}</TableCell>
                      <TableCell align="right">{t('common.actions')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {accounts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          <Typography color="text.secondary" py={4}>
                            {t('messages.noAccounts')}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      renderAccountTree(accounts)
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Grid>
      </Grid>
    );
  };

  // Render journal entries tab
  const renderJournal = () => {
    return (
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">{t('journal.title')}</Typography>
              <Button variant="contained" startIcon={<Add />} onClick={() => setJournalDialogOpen(true)}>
                {t('journal.addEntry')}
              </Button>
            </Box>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('journal.entryNumber')}</TableCell>
                      <TableCell>{t('journal.date')}</TableCell>
                      <TableCell>{t('journal.account')}</TableCell>
                      <TableCell>{t('journal.description')}</TableCell>
                      <TableCell align="right">{t('journal.debit')}</TableCell>
                      <TableCell align="right">{t('journal.credit')}</TableCell>
                      <TableCell align="right">{t('common.actions')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {journalEntries.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          <Typography color="text.secondary" py={4}>
                            {t('messages.noEntries')}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      journalEntries.map((entry) => (
                        <TableRow key={entry.id}>
                          <TableCell>
                            <Typography variant="body2" fontWeight="bold">{entry.entryNumber}</Typography>
                          </TableCell>
                          <TableCell>{new Date(entry.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <Typography variant="body2">{entry.account.code}</Typography>
                            <Typography variant="caption" color="text.secondary">{entry.account.name}</Typography>
                          </TableCell>
                          <TableCell>{entry.description || '-'}</TableCell>
                          <TableCell align="right" sx={{ color: entry.debit > 0 ? 'success.main' : 'text.secondary' }}>
                            {entry.debit > 0 ? formatCurrency(entry.debit) : '-'}
                          </TableCell>
                          <TableCell align="right" sx={{ color: entry.credit > 0 ? 'error.main' : 'text.secondary' }}>
                            {entry.credit > 0 ? formatCurrency(entry.credit) : '-'}
                          </TableCell>
                          <TableCell align="right">
                            <IconButton size="small" onClick={() => { setSelectedEntry(entry); setViewEntryDialogOpen(true); }}>
                              <Visibility fontSize="small" />
                            </IconButton>
                            <IconButton size="small" onClick={() => handleDeleteJournalEntry(entry.id)}>
                              <Delete fontSize="small" color="error" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Grid>
      </Grid>
    );
  };

  // Render financial statements tab
  const renderStatements = () => {
    return (
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <TextField
                label={t('statements.startDate')}
                type="date"
                value={statementPeriod.startDate}
                onChange={(e) => setStatementPeriod({ ...statementPeriod, startDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
                size="small"
              />
              <TextField
                label={t('statements.endDate')}
                type="date"
                value={statementPeriod.endDate}
                onChange={(e) => setStatementPeriod({ ...statementPeriod, endDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
                size="small"
              />
              <Button variant="contained" onClick={loadFinancialStatements} disabled={loading}>
                {t('statements.generate')}
              </Button>
            </Box>
          </Paper>
        </Grid>

        {loading && (
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          </Grid>
        )}

        {!loading && incomeStatement && (
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">{t('statements.incomeStatement')}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {new Date(statementPeriod.startDate).toLocaleDateString()} - {new Date(statementPeriod.endDate).toLocaleDateString()}
                </Typography>
              </Box>

              <Table size="small">
                <TableBody>
                  <TableRow sx={{ backgroundColor: 'action.selected' }}>
                    <TableCell><strong>Revenue</strong></TableCell>
                    <TableCell align="right"><strong>{formatCurrency(incomeStatement.revenue.total)}</strong></TableCell>
                  </TableRow>
                  {incomeStatement.revenue.accounts.map((acc: any) => (
                    <TableRow key={acc.code}>
                      <TableCell sx={{ pl: 4 }}>{acc.code} - {acc.name}</TableCell>
                      <TableCell align="right">{formatCurrency(acc.amount)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow sx={{ backgroundColor: 'action.selected' }}>
                    <TableCell><strong>Expenses</strong></TableCell>
                    <TableCell align="right"><strong>{formatCurrency(incomeStatement.expenses.total)}</strong></TableCell>
                  </TableRow>
                  {incomeStatement.expenses.accounts.map((acc: any) => (
                    <TableRow key={acc.code}>
                      <TableCell sx={{ pl: 4 }}>{acc.code} - {acc.name}</TableCell>
                      <TableCell align="right">{formatCurrency(acc.amount)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow sx={{ backgroundColor: incomeStatement.netIncome >= 0 ? 'success.light' : 'error.light' }}>
                    <TableCell><strong>Net Income</strong></TableCell>
                    <TableCell align="right">
                      <strong>{formatCurrency(incomeStatement.netIncome)}</strong>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Paper>
          </Grid>
        )}

        {!loading && balanceSheet && (
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">{t('statements.balanceSheet')}</Typography>
                <Typography variant="caption" color="text.secondary">
                  As of {new Date(balanceSheet.asOf).toLocaleDateString()}
                </Typography>
              </Box>

              <Table size="small">
                <TableBody>
                  <TableRow sx={{ backgroundColor: 'action.selected' }}>
                    <TableCell><strong>Assets</strong></TableCell>
                    <TableCell align="right"><strong>{formatCurrency(balanceSheet.assets.total)}</strong></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ pl: 4 }}>Current Assets</TableCell>
                    <TableCell align="right">{formatCurrency(balanceSheet.assets.current.total)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ pl: 4 }}>Non-Current Assets</TableCell>
                    <TableCell align="right">{formatCurrency(balanceSheet.assets.nonCurrent.total)}</TableCell>
                  </TableRow>
                  <TableRow sx={{ backgroundColor: 'action.selected' }}>
                    <TableCell><strong>Liabilities</strong></TableCell>
                    <TableCell align="right"><strong>{formatCurrency(balanceSheet.liabilities.total)}</strong></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ pl: 4 }}>Current Liabilities</TableCell>
                    <TableCell align="right">{formatCurrency(balanceSheet.liabilities.current.total)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ pl: 4 }}>Non-Current Liabilities</TableCell>
                    <TableCell align="right">{formatCurrency(balanceSheet.liabilities.nonCurrent.total)}</TableCell>
                  </TableRow>
                  <TableRow sx={{ backgroundColor: 'action.selected' }}>
                    <TableCell><strong>Equity</strong></TableCell>
                    <TableCell align="right"><strong>{formatCurrency(balanceSheet.equity.total)}</strong></TableCell>
                  </TableRow>
                  <TableRow sx={{ backgroundColor: 'action.selected' }}>
                    <TableCell><strong>Total Liabilities & Equity</strong></TableCell>
                    <TableCell align="right"><strong>{formatCurrency(balanceSheet.totalLiabilitiesAndEquity)}</strong></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Paper>
          </Grid>
        )}
      </Grid>
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">{t('title')}</Typography>
        <Button variant="outlined" startIcon={<Download />}>
          {t('statements.export')}
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)}>
          <Tab icon={<AccountBalance />} iconPosition="start" label={t('tabs.dashboard')} value="dashboard" />
          <Tab icon={<Receipt />} iconPosition="start" label={t('tabs.accounts')} value="accounts" />
          <Tab icon={<Edit />} iconPosition="start" label={t('tabs.journal')} value="journal" />
          <Tab icon={<Assessment />} iconPosition="start" label={t('tabs.statements')} value="statements" />
        </Tabs>
      </Box>

      {activeTab === 'dashboard' && renderDashboard()}
      {activeTab === 'accounts' && renderAccounts()}
      {activeTab === 'journal' && renderJournal()}
      {activeTab === 'statements' && renderStatements()}

      {/* Account Dialog */}
      <Dialog open={accountDialogOpen} onClose={() => setAccountDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{selectedAccount ? t('form.editAccount') : t('form.addAccount')}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={6}>
              <TextField
                label={t('form.accountCode')}
                fullWidth
                value={accountForm.code}
                onChange={(e) => setAccountForm({ ...accountForm, code: e.target.value })}
                disabled={!!selectedAccount}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label={t('form.accountName')}
                fullWidth
                value={accountForm.name}
                onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>{t('form.accountType')}</InputLabel>
                <Select
                  value={accountForm.type}
                  label={t('form.accountType')}
                  onChange={(e) => setAccountForm({ ...accountForm, type: e.target.value as any })}
                >
                  <MenuItem value="asset">{t('accounts.types.asset')}</MenuItem>
                  <MenuItem value="liability">{t('accounts.types.liability')}</MenuItem>
                  <MenuItem value="equity">{t('accounts.types.equity')}</MenuItem>
                  <MenuItem value="revenue">{t('accounts.types.revenue')}</MenuItem>
                  <MenuItem value="expense">{t('accounts.types.expense')}</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAccountDialogOpen(false)}>{t('form.cancel')}</Button>
          <Button variant="contained" onClick={handleCreateAccount}>
            {selectedAccount ? t('common.actions.update') : t('form.create')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Journal Entry Dialog */}
      <Dialog open={journalDialogOpen} onClose={() => setJournalDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t('form.addEntry')}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                label={t('journal.account')}
                fullWidth
                select
                value={journalForm.accountId}
                onChange={(e) => setJournalForm({ ...journalForm, accountId: e.target.value })}
              >
                {accounts.map((acc) => (
                  <MenuItem key={acc.id} value={acc.id}>
                    {acc.code} - {acc.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField
                label={t('journal.debit')}
                fullWidth
                type="number"
                value={journalForm.debit}
                onChange={(e) => setJournalForm({ ...journalForm, debit: e.target.value, credit: '' })}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label={t('journal.credit')}
                fullWidth
                type="number"
                value={journalForm.credit}
                onChange={(e) => setJournalForm({ ...journalForm, credit: e.target.value, debit: '' })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label={t('journal.description')}
                fullWidth
                value={journalForm.description}
                onChange={(e) => setJournalForm({ ...journalForm, description: e.target.value })}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label={t('journal.referenceType')}
                fullWidth
                value={journalForm.referenceType}
                onChange={(e) => setJournalForm({ ...journalForm, referenceType: e.target.value })}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                label={t('journal.referenceId')}
                fullWidth
                value={journalForm.referenceId}
                onChange={(e) => setJournalForm({ ...journalForm, referenceId: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setJournalDialogOpen(false)}>{t('form.cancel')}</Button>
          <Button variant="contained" onClick={handleCreateJournalEntry}>{t('form.create')}</Button>
        </DialogActions>
      </Dialog>

      {/* View Entry Dialog */}
      <Dialog open={viewEntryDialogOpen} onClose={() => setViewEntryDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t('journal.viewEntry')}</DialogTitle>
        <DialogContent>
          {selectedEntry && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <Typography variant="subtitle2">{t('journal.entryNumber')}</Typography>
                <Typography>{selectedEntry.entryNumber}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2">{t('journal.date')}</Typography>
                <Typography>{new Date(selectedEntry.createdAt).toLocaleString()}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2">{t('journal.account')}</Typography>
                <Typography>{selectedEntry.account.code} - {selectedEntry.account.name}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2">{t('journal.description')}</Typography>
                <Typography>{selectedEntry.description || '-'}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2">{t('journal.debit')}</Typography>
                <Typography color="success.main">{formatCurrency(selectedEntry.debit)}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="subtitle2">{t('journal.credit')}</Typography>
                <Typography color="error.main">{formatCurrency(selectedEntry.credit)}</Typography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewEntryDialogOpen(false)}>{t('common.actions.close')}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
