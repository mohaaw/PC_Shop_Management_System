import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Chip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  TablePagination,
  Snackbar,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Search,
  Star,
  ShoppingCart,
  TrendingUp,
  AttachMoney,
} from '@mui/icons-material';
import { customerService, Customer } from '../services/customerService';
import { useAppTranslation } from '../contexts/LocaleContext';

const tierColors: Record<string, string> = {
  bronze: '#cd7f32',
  silver: '#c0c0c0',
  gold: '#ffd700',
  platinum: '#e5e4e2',
};

interface CustomerFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  postalCode: string;
  notes: string;
}

const emptyFormData: CustomerFormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  country: '',
  postalCode: '',
  notes: '',
};

export default function Customers() {
  const { t } = useAppTranslation('customers');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loyaltyTierFilter, setLoyaltyTierFilter] = useState<string>('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [formData, setFormData] = useState<CustomerFormData>(emptyFormData);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: any = {
        page: page + 1,
        limit: rowsPerPage,
      };
      if (searchTerm) params.search = searchTerm;
      if (loyaltyTierFilter) params.loyaltyTier = loyaltyTierFilter;

      const response = await customerService.getCustomers(params);
      setCustomers(response.data.data || []);
      setTotalCustomers(response.data.meta?.total || 0);
    } catch (err: any) {
      setError(err.response?.data?.message || t('messages.failedToFetch'));
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, searchTerm, loyaltyTierFilter]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleSearch = () => {
    setPage(0);
    fetchCustomers();
  };

  const handleOpenDialog = (customer?: Customer) => {
    if (customer) {
      setIsEditing(true);
      setSelectedCustomer(customer);
      setFormData({
        firstName: customer.firstName,
        lastName: customer.lastName,
        email: customer.email || '',
        phone: customer.phone || '',
        address: customer.address || '',
        city: customer.city || '',
        country: customer.country || '',
        postalCode: customer.postalCode || '',
        notes: customer.notes || '',
      });
    } else {
      setIsEditing(false);
      setSelectedCustomer(null);
      setFormData(emptyFormData);
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData(emptyFormData);
    setIsEditing(false);
    setSelectedCustomer(null);
  };

  const handleSaveCustomer = async () => {
    try {
      if (isEditing && selectedCustomer) {
        await customerService.updateCustomer(selectedCustomer.id, formData);
        setSnackbar({ open: true, message: t('messages.updated'), severity: 'success' });
      } else {
        await customerService.createCustomer(formData);
        setSnackbar({ open: true, message: t('messages.created'), severity: 'success' });
      }
      handleCloseDialog();
      fetchCustomers();
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || t('messages.failedToSave'),
        severity: 'error',
      });
    }
  };

  const handleDeleteCustomer = async (id: string) => {
    if (!confirm(t('messages.confirmDelete'))) return;
    try {
      await customerService.deleteCustomer(id);
      setSnackbar({ open: true, message: t('messages.deleted'), severity: 'success' });
      fetchCustomers();
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || t('messages.failedToDelete'),
        severity: 'error',
      });
    }
  };

  const handleViewCustomer = async (id: string) => {
    try {
      const customer = await customerService.getCustomer(id);
      setSelectedCustomer(customer);
      setOpenViewDialog(true);
      setActiveTab(0);
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || t('messages.failedToFetch'),
        severity: 'error',
      });
    }
  };

  const handleAddLoyaltyPoints = async (points: number) => {
    if (!selectedCustomer) return;
    try {
      await customerService.addLoyaltyPoints(selectedCustomer.id, points, 'Manual adjustment');
      setSnackbar({ open: true, message: t('messages.pointsAdded', { points }), severity: 'success' });
      fetchCustomers();
      if (selectedCustomer) {
        const updated = await customerService.getCustomer(selectedCustomer.id);
        setSelectedCustomer(updated);
      }
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || t('messages.failedToAddPoints'),
        severity: 'error',
      });
    }
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  if (loading && customers.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">{t('title')}</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()}>
          {t('actions.addCustomer')}
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    {t('stats.totalCustomers')}
                  </Typography>
                  <Typography variant="h4">{totalCustomers}</Typography>
                </Box>
                <ShoppingCart color="primary" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    {t('stats.activeCustomers')}
                  </Typography>
                  <Typography variant="h4">{customers.filter((c) => c.isActive).length}</Typography>
                </Box>
                <TrendingUp color="success" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    {t('stats.goldMembers')}
                  </Typography>
                  <Typography variant="h4">
                    {customers.filter((c) => c.loyaltyTier === 'gold' || c.loyaltyTier === 'platinum').length}
                  </Typography>
                </Box>
                <Star color="warning" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    {t('stats.avgLoyaltyPoints')}
                  </Typography>
                  <Typography variant="h4">
                    {customers.length > 0
                      ? Math.round(customers.reduce((sum, c) => sum + c.loyaltyPoints, 0) / customers.length)
                      : 0}
                  </Typography>
                </Box>
                <AttachMoney color="info" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ mb: 3, p: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder={t('filters.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>{t('filters.loyaltyTier')}</InputLabel>
              <Select
                value={loyaltyTierFilter}
                label={t('filters.loyaltyTier')}
                onChange={(e) => {
                  setLoyaltyTierFilter(e.target.value);
                  setPage(0);
                }}
              >
                <MenuItem value="">{t('filters.allTiers')}</MenuItem>
                <MenuItem value="bronze">{t('tiers.bronze')}</MenuItem>
                <MenuItem value="silver">{t('tiers.silver')}</MenuItem>
                <MenuItem value="gold">{t('tiers.gold')}</MenuItem>
                <MenuItem value="platinum">{t('tiers.platinum')}</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button fullWidth variant="contained" onClick={handleSearch}>
              {t('filters.search')}
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Customers Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('table.name')}</TableCell>
              <TableCell>{t('table.email')}</TableCell>
              <TableCell>{t('table.phone')}</TableCell>
              <TableCell>{t('table.loyaltyPoints')}</TableCell>
              <TableCell>{t('table.tier')}</TableCell>
              <TableCell>{t('table.status')}</TableCell>
              <TableCell>{t('table.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {customers.map((customer) => (
              <TableRow key={customer.id}>
                <TableCell>{`${customer.firstName} ${customer.lastName}`}</TableCell>
                <TableCell>{customer.email || '-'}</TableCell>
                <TableCell>{customer.phone || '-'}</TableCell>
                <TableCell>{customer.loyaltyPoints}</TableCell>
                <TableCell>
                  <Chip
                    label={customer.loyaltyTier}
                    sx={{
                      backgroundColor: tierColors[customer.loyaltyTier],
                      color: customer.loyaltyTier === 'platinum' ? '#000' : '#fff',
                    }}
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={customer.isActive ? t('status.active') : t('status.inactive')}
                    color={customer.isActive ? 'success' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <IconButton size="small" color="primary" onClick={() => handleViewCustomer(customer.id)}>
                    <Search />
                  </IconButton>
                  <IconButton size="small" color="primary" onClick={() => handleOpenDialog(customer)}>
                    <Edit />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDeleteCustomer(customer.id)}>
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {customers.length === 0 && !loading && (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  {t('messages.noCustomers')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[10, 25, 50]}
          component="div"
          count={totalCustomers}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>

      {/* Add/Edit Customer Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{isEditing ? t('form.editTitle') : t('form.addTitle')}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  label={t('form.firstName')}
                  fullWidth
                  required
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label={t('form.lastName')}
                  fullWidth
                  required
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                />
              </Grid>
            </Grid>
            <TextField
              label={t('form.email')}
              type="email"
              fullWidth
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <TextField
              label={t('form.phone')}
              fullWidth
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
            <TextField
              label={t('form.address')}
              multiline
              rows={2}
              fullWidth
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            />
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <TextField
                  label={t('form.city')}
                  fullWidth
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label={t('form.country')}
                  fullWidth
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label={t('form.postalCode')}
                  fullWidth
                  value={formData.postalCode}
                  onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                />
              </Grid>
            </Grid>
            <TextField
              label={t('form.notes')}
              multiline
              rows={3}
              fullWidth
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>{t('form.cancel')}</Button>
          <Button
            variant="contained"
            onClick={handleSaveCustomer}
            disabled={!formData.firstName || !formData.lastName}
          >
            {t('form.save')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Customer Dialog */}
      <Dialog open={openViewDialog} onClose={() => setOpenViewDialog(false)} maxWidth="md" fullWidth>
        {selectedCustomer && (
          <>
            <DialogTitle>
              {selectedCustomer.firstName} {selectedCustomer.lastName}
            </DialogTitle>
            <DialogContent>
              <Tabs value={activeTab} onChange={(_e, v) => setActiveTab(v)} sx={{ mb: 2 }}>
                <Tab label={t('viewDialog.details')} />
                <Tab label={t('viewDialog.purchaseHistory')} />
                <Tab label={t('viewDialog.loyalty')} />
              </Tabs>

              {activeTab === 0 && (
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      {t('viewDialog.email')}
                    </Typography>
                    <Typography>{selectedCustomer.email || t('viewDialog.na')}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      {t('viewDialog.phone')}
                    </Typography>
                    <Typography>{selectedCustomer.phone || t('viewDialog.na')}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      {t('viewDialog.address')}
                    </Typography>
                    <Typography>{selectedCustomer.address || t('viewDialog.na')}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      {t('viewDialog.cityCountry')}
                    </Typography>
                    <Typography>
                      {selectedCustomer.city || t('viewDialog.na')}, {selectedCustomer.country || t('viewDialog.na')}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      {t('viewDialog.loyaltyPoints')}
                    </Typography>
                    <Typography>{selectedCustomer.loyaltyPoints}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      {t('viewDialog.loyaltyTier')}
                    </Typography>
                    <Chip
                      label={selectedCustomer.loyaltyTier}
                      sx={{
                        backgroundColor: tierColors[selectedCustomer.loyaltyTier],
                        color: selectedCustomer.loyaltyTier === 'platinum' ? '#000' : '#fff',
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">
                      {t('viewDialog.notes')}
                    </Typography>
                    <Typography>{selectedCustomer.notes || t('viewDialog.na')}</Typography>
                  </Grid>
                </Grid>
              )}

              {activeTab === 1 && (
                <Typography variant="body2" color="text.secondary">
                  {t('viewDialog.purchaseHistoryPlaceholder')}
                </Typography>
              )}

              {activeTab === 2 && (
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Box>
                      <Typography variant="h6">{selectedCustomer.loyaltyPoints} points</Typography>
                      <Chip
                        label={selectedCustomer.loyaltyTier}
                        sx={{
                          backgroundColor: tierColors[selectedCustomer.loyaltyTier],
                          color: selectedCustomer.loyaltyTier === 'platinum' ? '#000' : '#fff',
                        }}
                      />
                    </Box>
                    <Button
                      variant="outlined"
                      startIcon={<Star />}
                      onClick={() => handleAddLoyaltyPoints(100)}
                    >
                      {t('viewDialog.addPoints')}
                    </Button>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {t('viewDialog.totalPurchases')}: ${selectedCustomer.totalPurchases?.toFixed(2) || '0.00'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t('viewDialog.lastPurchase')}:{' '}
                    {selectedCustomer.lastPurchaseAt
                      ? new Date(selectedCustomer.lastPurchaseAt).toLocaleDateString()
                      : t('viewDialog.na')}
                  </Typography>
                </Box>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenViewDialog(false)}>{t('viewDialog.close')}</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}
