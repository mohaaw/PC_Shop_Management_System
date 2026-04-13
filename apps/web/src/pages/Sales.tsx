import { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Card,
  CardContent,
  Alert,
  Divider,
} from '@mui/material';
import {
  Visibility,
  Print,
  Cancel,
  Search,
  FilterList,
  Download,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { salesService, Sale, SaleItem, Payment } from '../services/salesService';
import { receiptsService } from '../services/receiptsService';
import { useAppTranslation } from '../contexts/LocaleContext';

export default function Sales() {
  const queryClient = useQueryClient();
  const { t } = useAppTranslation('sales');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>('all');
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Fetch sales
  const { data: salesData, isLoading, refetch } = useQuery({
    queryKey: ['sales', page, rowsPerPage, statusFilter, paymentStatusFilter, searchTerm],
    queryFn: () =>
      salesService.getSales({
        page: page + 1,
        limit: rowsPerPage,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        paymentStatus: paymentStatusFilter !== 'all' ? paymentStatusFilter : undefined,
        search: searchTerm || undefined,
      }),
  });

  // Cancel sale mutation
  const cancelSaleMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      salesService.cancelSale(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      setCancelDialogOpen(false);
      setSuccess(t('messages.saleCancelled'));
      setTimeout(() => setSuccess(null), 3000);
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || t('messages.failedToCancel'));
      setTimeout(() => setError(null), 3000);
    },
  });

  const handleViewDetails = (sale: Sale) => {
    setSelectedSale(sale);
    setDetailDialogOpen(true);
  };

  const handlePrintReceipt = async (saleId: string) => {
    try {
      await receiptsService.printToThermal(saleId);
      setSuccess(t('messages.receiptSent'));
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || t('messages.failedToPrint'));
      setTimeout(() => setError(null), 3000);
    }
  };

  const handlePreviewReceipt = async (saleId: string) => {
    try {
      await receiptsService.previewReceipt(saleId);
    } catch (err: any) {
      setError(err.response?.data?.message || t('messages.failedToPreview'));
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleCancelSale = () => {
    if (selectedSale && cancelReason) {
      cancelSaleMutation.mutate({ id: selectedSale.id, reason: cancelReason });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'error';
      case 'refunded':
        return 'default';
      default:
        return 'default';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'success';
      case 'pending':
        return 'warning';
      case 'partial':
        return 'info';
      case 'refunded':
        return 'default';
      default:
        return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">{t('title')}</Typography>
        <Button variant="outlined" startIcon={<Download />}>
          {t('filters.export')}
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                {t('stats.totalSales')}
              </Typography>
              <Typography variant="h4">
                {salesData?.meta.total || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                {t('stats.totalRevenue')}
              </Typography>
              <Typography variant="h4" color="primary">
                ${salesData?.data.reduce((sum, sale) => sum + sale.totalAmount, 0).toFixed(2) || '0.00'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                {t('stats.completed')}
              </Typography>
              <Typography variant="h4" color="success.main">
                {salesData?.data.filter(s => s.status === 'completed').length || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                {t('stats.pending')}
              </Typography>
              <Typography variant="h4" color="warning.main">
                {salesData?.data.filter(s => s.status === 'pending').length || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder={t('filters.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>{t('filters.status')}</InputLabel>
              <Select
                value={statusFilter}
                label={t('filters.status')}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="all">{t('filters.allStatuses')}</MenuItem>
                <MenuItem value="completed">{t('statuses.completed')}</MenuItem>
                <MenuItem value="pending">{t('statuses.pending')}</MenuItem>
                <MenuItem value="cancelled">{t('statuses.cancelled')}</MenuItem>
                <MenuItem value="refunded">{t('statuses.refunded')}</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>{t('filters.paymentStatus')}</InputLabel>
              <Select
                value={paymentStatusFilter}
                label={t('filters.paymentStatus')}
                onChange={(e) => setPaymentStatusFilter(e.target.value)}
              >
                <MenuItem value="all">{t('filters.allPaymentStatuses')}</MenuItem>
                <MenuItem value="paid">{t('paymentStatuses.paid')}</MenuItem>
                <MenuItem value="pending">{t('paymentStatuses.pending')}</MenuItem>
                <MenuItem value="partial">{t('paymentStatuses.partial')}</MenuItem>
                <MenuItem value="refunded">{t('paymentStatuses.refunded')}</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<FilterList />}
              onClick={() => refetch()}
            >
              {t('filters.apply')}
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Sales Table */}
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('table.invoiceNumber')}</TableCell>
                <TableCell>{t('table.date')}</TableCell>
                <TableCell>{t('table.customer')}</TableCell>
                <TableCell>{t('table.cashier')}</TableCell>
                <TableCell align="right">{t('table.items')}</TableCell>
                <TableCell align="right">{t('table.total')}</TableCell>
                <TableCell>{t('table.status')}</TableCell>
                <TableCell>{t('table.payment')}</TableCell>
                <TableCell align="right">{t('table.actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={9} align="center">
                    {t('messages.loading')}
                  </TableCell>
                </TableRow>
              ) : salesData?.data && salesData.data.length > 0 ? (
                salesData.data.map((sale: Sale) => (
                  <TableRow key={sale.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={500}>
                        {sale.invoiceNumber}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {dayjs(sale.createdAt).format('MMM D, YYYY HH:mm')}
                    </TableCell>
                    <TableCell>
                      {sale.customer
                        ? `${sale.customer.firstName} ${sale.customer.lastName}`
                        : t('table.walkInCustomer')}
                    </TableCell>
                    <TableCell>
                      {sale.employee.firstName} {sale.employee.lastName}
                    </TableCell>
                    <TableCell align="right">{sale.items.length}</TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight={600}>
                        ${sale.totalAmount.toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={t(`statuses.${sale.status}`)}
                        color={getStatusColor(sale.status) as any}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={t(`paymentStatuses.${sale.paymentStatus}`)}
                        color={getPaymentStatusColor(sale.paymentStatus) as any}
                        variant={sale.paymentStatus === 'paid' ? 'filled' : 'outlined'}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => handleViewDetails(sale)}
                        title={t('actions.viewDetails')}
                      >
                        <Visibility />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handlePrintReceipt(sale.id)}
                        title={t('actions.printReceipt')}
                      >
                        <Print />
                      </IconButton>
                      {sale.status === 'pending' && (
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => {
                            setSelectedSale(sale);
                            setCancelDialogOpen(true);
                          }}
                          title={t('actions.cancelSale')}
                        >
                          <Cancel />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">{t('messages.noSales')}</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={salesData?.meta.total || 0}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[10, 25, 50, 100]}
        />
      </Paper>

      {/* Sale Detail Dialog */}
      <Dialog
        open={detailDialogOpen}
        onClose={() => setDetailDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedSale && (
          <>
            <DialogTitle>
              {t('detailDialog.title', { invoiceNumber: selectedSale.invoiceNumber })}
            </DialogTitle>
            <DialogContent>
              <Grid container spacing={3} sx={{ mt: 1 }}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    {t('detailDialog.invoiceInfo')}
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="body2">
                      <strong>{t('detailDialog.invoiceNumber')}</strong> {selectedSale.invoiceNumber}
                    </Typography>
                    <Typography variant="body2">
                      <strong>{t('detailDialog.date')}</strong>{' '}
                      {dayjs(selectedSale.createdAt).format('MMM D, YYYY HH:mm')}
                    </Typography>
                    <Typography variant="body2">
                      <strong>{t('detailDialog.location')}</strong> {selectedSale.location.name}
                    </Typography>
                    <Typography variant="body2">
                      <strong>{t('detailDialog.cashier')}</strong>{' '}
                      {selectedSale.employee.firstName} {selectedSale.employee.lastName}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    {t('detailDialog.customerInfo')}
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    {selectedSale.customer ? (
                      <>
                        <Typography variant="body2">
                          <strong>{t('detailDialog.name')}</strong>{' '}
                          {selectedSale.customer.firstName} {selectedSale.customer.lastName}
                        </Typography>
                        {selectedSale.customer.email && (
                          <Typography variant="body2">
                            <strong>{t('detailDialog.email')}</strong> {selectedSale.customer.email}
                          </Typography>
                        )}
                        {selectedSale.customer.phone && (
                          <Typography variant="body2">
                            <strong>{t('detailDialog.phone')}</strong> {selectedSale.customer.phone}
                          </Typography>
                        )}
                      </>
                    ) : (
                      <Typography variant="body2">{t('table.walkInCustomer')}</Typography>
                    )}
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                    {t('detailDialog.items')}
                  </Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>{t('detailDialog.product')}</TableCell>
                          <TableCell align="right">{t('detailDialog.qty')}</TableCell>
                          <TableCell align="right">{t('detailDialog.unitPrice')}</TableCell>
                          <TableCell align="right">{t('detailDialog.discount')}</TableCell>
                          <TableCell align="right">{t('detailDialog.total')}</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {selectedSale.items.map((item: SaleItem) => (
                          <TableRow key={item.id}>
                            <TableCell>
                              <Typography variant="body2">{item.product.name}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {item.product.sku}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">{item.quantity}</TableCell>
                            <TableCell align="right">
                              ${item.unitPrice.toFixed(2)}
                            </TableCell>
                            <TableCell align="right">
                              ${(item.discountAmount || 0).toFixed(2)}
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" fontWeight={600}>
                                ${item.totalAmount.toFixed(2)}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                    {t('detailDialog.paymentInfo')}
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="body2">
                      <strong>{t('detailDialog.paymentMethod')}</strong>{' '}
                      {selectedSale.paymentMethod.replace('_', ' ').toUpperCase()}
                    </Typography>
                    <Typography variant="body2">
                      <strong>{t('detailDialog.paymentStatus')}</strong> {t(`paymentStatuses.${selectedSale.paymentStatus}`)}
                    </Typography>
                    <Box sx={{ mt: 1 }}>
                      {selectedSale.payments.map((payment: Payment) => (
                        <Typography variant="body2" key={payment.id}>
                          <Chip
                            size="small"
                            label={payment.method}
                            sx={{ mr: 1 }}
                          />
                          ${payment.amount.toFixed(2)}
                          {payment.reference && ` (Ref: ${payment.reference})`}
                        </Typography>
                      ))}
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Box
                    sx={{
                      bgcolor: 'grey.100',
                      p: 2,
                      borderRadius: 1,
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography>{t('detailDialog.subtotal')}:</Typography>
                      <Typography>${selectedSale.subtotal.toFixed(2)}</Typography>
                    </Box>
                    {selectedSale.discountAmount > 0 && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography>{t('detailDialog.discount')}:</Typography>
                        <Typography color="error">
                          -${selectedSale.discountAmount.toFixed(2)}
                        </Typography>
                      </Box>
                    )}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography>{t('detailDialog.tax')}:</Typography>
                      <Typography>${selectedSale.taxAmount.toFixed(2)}</Typography>
                    </Box>
                    <Divider sx={{ my: 1 }} />
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontWeight: 600,
                        fontSize: '1.1rem',
                      }}
                    >
                      <Typography>{t('detailDialog.total')}:</Typography>
                      <Typography color="primary">
                        ${selectedSale.totalAmount.toFixed(2)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                      <Typography>{t('detailDialog.paid')}:</Typography>
                      <Typography color="success.main">
                        ${selectedSale.paidAmount.toFixed(2)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography>{t('detailDialog.change')}:</Typography>
                      <Typography>
                        ${selectedSale.changeAmount.toFixed(2)}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDetailDialogOpen(false)}>{t('detailDialog.close')}</Button>
              <Button
                onClick={() => handlePreviewReceipt(selectedSale.id)}
                startIcon={<Print />}
              >
                {t('actions.previewReceipt')}
              </Button>
              <Button
                onClick={() => handlePrintReceipt(selectedSale.id)}
                variant="contained"
                startIcon={<Print />}
              >
                {t('actions.printReceipt')}
              </Button>
              {selectedSale.status === 'pending' && (
                <Button
                  color="error"
                  onClick={() => {
                    setCancelDialogOpen(true);
                    setDetailDialogOpen(false);
                  }}
                  startIcon={<Cancel />}
                >
                  {t('actions.cancelSale')}
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Cancel Sale Dialog */}
      <Dialog open={cancelDialogOpen} onClose={() => setCancelDialogOpen(false)}>
        <DialogTitle>{t('cancelDialog.title')}</DialogTitle>
        <DialogContent sx={{ minWidth: 400 }}>
          <Typography variant="body2" sx={{ mb: 2 }}>
            {t('cancelDialog.message')}
          </Typography>
          <TextField
            fullWidth
            label={t('cancelDialog.reason')}
            multiline
            rows={3}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialogOpen(false)}>{t('cancelDialog.no')}</Button>
          <Button
            color="error"
            onClick={handleCancelSale}
            disabled={!cancelReason || cancelSaleMutation.isPending}
          >
            {t('cancelDialog.yes')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
