import { useState, useEffect, useCallback } from 'react';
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
  Chip,
  TextField,
  Button,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  CircularProgress,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TablePagination,
  Tooltip,
  Tabs,
  Tab,
} from '@mui/material';
import { useAppTranslation } from '../contexts/LocaleContext';
import {
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Refresh as RefreshIcon,
  History as HistoryIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import inventoryService, { InventoryItem, StockMovement, InventorySummary } from '../services/inventoryService';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`inventory-tabpanel-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

export default function Inventory() {
  const { t } = useAppTranslation('inventory');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [summary, setSummary] = useState<InventorySummary | null>(null);
  const [lowStockItems, setLowStockItems] = useState<InventoryItem[]>([]);
  const [allMovements, setAllMovements] = useState<StockMovement[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'in_stock' | 'low_stock' | 'out_of_stock'>('all');
  const [tabValue, setTabValue] = useState(0);

  // Adjustment dialog state
  const [adjustDialogOpen, setAdjustDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [adjustmentQty, setAdjustmentQty] = useState<number>(0);
  const [adjustmentType, setAdjustmentType] = useState<'increase' | 'decrease'>('increase');
  const [adjustmentReason, setAdjustmentReason] = useState('');
  const [adjusting, setAdjusting] = useState(false);

  // Movement history dialog state
  const [movementDialogOpen, setMovementDialogOpen] = useState(false);
  const [selectedMovements, setSelectedMovements] = useState<StockMovement[]>([]);
  const [movementLoading, setMovementLoading] = useState(false);

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [inventoryData, summaryData, lowStockData, movementsData] = await Promise.all([
        inventoryService.getInventory({
          search: searchTerm || undefined,
          status: statusFilter !== 'all' ? statusFilter : undefined,
          page: page + 1,
          limit: rowsPerPage,
        }),
        inventoryService.getSummary(),
        inventoryService.getLowStockItems(),
        inventoryService.getStockMovements({ limit: 100 }),
      ]);
      setInventory(inventoryData.items || []);
      setTotalItems(inventoryData.total || 0);
      setSummary(summaryData);
      setLowStockItems(lowStockData);
      setAllMovements(movementsData.movements || []);
    } catch (err: any) {
      setError(err.response?.data?.message || t('messages.failedToFetch'));
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, searchTerm, statusFilter]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const handleRefresh = () => {
    fetchInventory();
  };

  const handleOpenAdjustDialog = (item: InventoryItem) => {
    setSelectedItem(item);
    setAdjustmentQty(0);
    setAdjustmentReason('');
    setAdjustmentType('increase');
    setAdjustDialogOpen(true);
  };

  const handleOpenMovementHistory = async (item: InventoryItem) => {
    setSelectedItem(item);
    setMovementLoading(true);
    try {
      const data = await inventoryService.getStockMovements({
        inventoryId: item.id,
        limit: 20,
      });
      setSelectedMovements(data.movements || []);
      setMovementDialogOpen(true);
    } catch (err: any) {
      setError(err.response?.data?.message || t('messages.failedToFetchMovement'));
    } finally {
      setMovementLoading(false);
    }
  };

  const handleAdjustStock = async () => {
    if (!selectedItem || adjustmentQty <= 0) return;

    setAdjusting(true);
    try {
      const quantity = adjustmentType === 'decrease' ? -adjustmentQty : adjustmentQty;
      await inventoryService.adjustStock(selectedItem.id, {
        quantity,
        type: 'adjustment',
        notes: adjustmentReason || `${adjustmentType === 'increase' ? 'Stock increase' : 'Stock decrease'}`,
      });
      setAdjustDialogOpen(false);
      fetchInventory();
    } catch (err: any) {
      setError(err.response?.data?.message || t('messages.failedToAdjust'));
    } finally {
      setAdjusting(false);
    }
  };

  const getStockStatus = (item: InventoryItem) => {
    if (item.available <= 0) {
      return { label: t('stockStatus.outOfStock'), color: 'error' as const, icon: <ErrorIcon /> };
    }
    if (item.available <= item.product.minStockLevel) {
      return { label: t('stockStatus.lowStock'), color: 'warning' as const, icon: <WarningIcon /> };
    }
    return { label: t('stockStatus.inStock'), color: 'success' as const, icon: <CheckCircleIcon /> };
  };

  const getMovementTypeColor = (type: string) => {
    const colors: Record<string, 'default' | 'success' | 'warning' | 'error' | 'info'> = {
      purchase: 'success',
      sale: 'info',
      return: 'warning',
      transfer: 'default',
      adjustment: 'default',
      damage: 'error',
    };
    return colors[type] || 'default';
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  if (loading && !inventory.length) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">{t('title')}</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Tooltip title={t('tooltips.refresh')}>
            <IconButton onClick={handleRefresh} color="primary">
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      {summary && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography color="text.secondary">{t('stats.totalProducts')}</Typography>
              <Typography variant="h4">{summary.totalProducts}</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography color="text.secondary">{t('stats.inStock')}</Typography>
              <Typography variant="h4" color="success.main">
                {summary.inStockCount}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography color="text.secondary">{t('stats.lowStock')}</Typography>
              <Typography variant="h4" color="warning.main">
                {summary.lowStockCount}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography color="text.secondary">{t('stats.outOfStock')}</Typography>
              <Typography variant="h4" color="error.main">
                {summary.outOfStockCount}
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      )}

      <Paper>
        <Tabs value={tabValue} onChange={handleTabChange} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tab label={t('tabs.allInventory')} />
          <Tab label={`${t('tabs.lowStock')} (${lowStockItems.length})`} />
          <Tab label={t('tabs.movementHistory')} />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <Box sx={{ display: 'flex', gap: 2, mb: 2, p: 2 }}>
            <TextField
              fullWidth
              placeholder={t('filters.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              size="small"
              sx={{ maxWidth: 300 }}
            />
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>{t('filters.status')}</InputLabel>
              <Select
                value={statusFilter}
                label={t('filters.status')}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | 'in_stock' | 'low_stock' | 'out_of_stock')}
              >
                <MenuItem value="all">{t('filters.all')}</MenuItem>
                <MenuItem value="in_stock">{t('filters.inStock')}</MenuItem>
                <MenuItem value="low_stock">{t('filters.lowStock')}</MenuItem>
                <MenuItem value="out_of_stock">{t('filters.outOfStock')}</MenuItem>
              </Select>
            </FormControl>
            <Button variant="outlined" onClick={handleRefresh}>
              {t('filters.apply')}
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t('table.sku')}</TableCell>
                  <TableCell>{t('table.productName')}</TableCell>
                  <TableCell align="right">{t('table.quantity')}</TableCell>
                  <TableCell align="right">{t('table.reserved')}</TableCell>
                  <TableCell align="right">{t('table.available')}</TableCell>
                  <TableCell align="right">{t('table.minStock')}</TableCell>
                  <TableCell>{t('table.location')}</TableCell>
                  <TableCell>{t('table.bin')}</TableCell>
                  <TableCell>{t('table.status')}</TableCell>
                  <TableCell>{t('table.lastCounted')}</TableCell>
                  <TableCell>{t('table.actions')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {inventory.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} align="center">
                      <Typography color="text.secondary" sx={{ py: 4 }}>
                        {t('messages.noItems')}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  inventory.map((item) => {
                    const status = getStockStatus(item);
                    return (
                      <TableRow key={item.id} hover>
                        <TableCell>{item.product.sku}</TableCell>
                        <TableCell>{item.product.name}</TableCell>
                        <TableCell align="right">{item.quantity}</TableCell>
                        <TableCell align="right">{item.reservedQuantity}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                          {item.available}
                        </TableCell>
                        <TableCell align="right">{item.product.minStockLevel}</TableCell>
                        <TableCell>{item.location.name}</TableCell>
                        <TableCell>{item.bin?.code || '-'}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={status.label}
                            color={status.color}
                            icon={status.icon}
                          />
                        </TableCell>
                        <TableCell>
                          {item.lastCountedAt
                            ? new Date(item.lastCountedAt).toLocaleDateString()
                            : t('stockStatus.never')}
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Tooltip title={t('tooltips.adjustStock')}>
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleOpenAdjustDialog(item)}
                              >
                                <AddIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title={t('tooltips.movementHistory')}>
                              <IconButton
                                size="small"
                                color="info"
                                onClick={() => handleOpenMovementHistory(item)}
                              >
                                <HistoryIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={totalItems}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[10, 20, 50, 100]}
          />
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          {lowStockItems.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <CheckCircleIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                {t('messages.wellStocked')}
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>{t('table.sku')}</TableCell>
                    <TableCell>{t('table.productName')}</TableCell>
                    <TableCell align="right">{t('table.available')}</TableCell>
                    <TableCell align="right">{t('table.minStock')}</TableCell>
                    <TableCell align="right">{t('table.shortage')}</TableCell>
                    <TableCell>{t('table.location')}</TableCell>
                    <TableCell>{t('table.actions')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {lowStockItems.map((item) => {
                    const shortage = item.product.minStockLevel - item.available;
                    return (
                      <TableRow key={item.id} hover>
                        <TableCell>{item.product.sku}</TableCell>
                        <TableCell>{item.product.name}</TableCell>
                        <TableCell align="right" sx={{ color: 'warning.main', fontWeight: 'bold' }}>
                          {item.available}
                        </TableCell>
                        <TableCell align="right">{item.product.minStockLevel}</TableCell>
                        <TableCell align="right" sx={{ color: 'error.main' }}>
                          {shortage}
                        </TableCell>
                        <TableCell>{item.location.name}</TableCell>
                        <TableCell>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<AddIcon />}
                            onClick={() => handleOpenAdjustDialog(item)}
                          >
                            {t('table.restock')}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchInventory}
            sx={{ mb: 2 }}
          >
            {t('messages.refresh')}
          </Button>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t('movement.date')}</TableCell>
                  <TableCell>{t('movement.product')}</TableCell>
                  <TableCell>{t('movement.type')}</TableCell>
                  <TableCell align="right">{t('movement.change')}</TableCell>
                  <TableCell align="right">{t('movement.previous')}</TableCell>
                  <TableCell align="right">{t('movement.new')}</TableCell>
                  <TableCell>{t('movement.location')}</TableCell>
                  <TableCell>{t('movement.notes')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {allMovements.length > 0 ? (
                  allMovements.map((movement) => {
                    const item = inventory.find((inv) => inv.id === movement.inventoryId);
                    return (
                      <TableRow key={movement.id} hover>
                        <TableCell>
                          {new Date(movement.createdAt).toLocaleString()}
                        </TableCell>
                        <TableCell>{item?.product.name || t('movement.unknown')}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={t(`movement.types.${movement.type}` as any)}
                            color={getMovementTypeColor(movement.type)}
                          />
                        </TableCell>
                        <TableCell
                          align="right"
                          sx={{
                            color: movement.quantity > 0 ? 'success.main' : 'error.main',
                            fontWeight: 'bold',
                          }}
                        >
                          {movement.quantity > 0 ? '+' : ''}
                          {movement.quantity}
                        </TableCell>
                        <TableCell align="right">{movement.previousQty}</TableCell>
                        <TableCell align="right">{movement.newQty}</TableCell>
                        <TableCell>{item?.location.name || t('movement.unknown')}</TableCell>
                        <TableCell>{movement.notes || '-'}</TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      <Typography color="text.secondary" sx={{ py: 4 }}>
                        {t('movement.noMovements')}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      </Paper>

      {/* Stock Adjustment Dialog */}
      <Dialog open={adjustDialogOpen} onClose={() => !adjusting && setAdjustDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {t('adjustment.title', { productName: selectedItem?.product.name || '' })}
          <IconButton
            aria-label={t('common.actions.close')}
            onClick={() => setAdjustDialogOpen(false)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
            disabled={adjusting}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  {t('adjustment.currentStock')}
                </Typography>
                <Typography variant="h5">{selectedItem?.quantity}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  {t('adjustment.available')}
                </Typography>
                <Typography variant="h5" color={selectedItem && selectedItem.available <= 0 ? 'error' : 'success'}>
                  {selectedItem?.available}
                </Typography>
              </Grid>
            </Grid>

            <Box sx={{ mt: 3 }}>
              <FormControl fullWidth>
                <InputLabel>{t('adjustment.adjustmentType')}</InputLabel>
                <Select
                  value={adjustmentType}
                  label={t('adjustment.adjustmentType')}
                  onChange={(e) => setAdjustmentType(e.target.value as 'increase' | 'decrease')}
                  disabled={adjusting}
                >
                  <MenuItem value="increase">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AddIcon color="success" fontSize="small" /> {t('adjustment.increase')}
                    </Box>
                  </MenuItem>
                  <MenuItem value="decrease">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <RemoveIcon color="error" fontSize="small" /> {t('adjustment.decrease')}
                    </Box>
                  </MenuItem>
                </Select>
              </FormControl>
            </Box>

            <TextField
              fullWidth
              label={t('adjustment.quantity')}
              type="number"
              value={adjustmentQty}
              onChange={(e) => setAdjustmentQty(Math.max(0, parseInt(e.target.value) || 0))}
              sx={{ mt: 2 }}
              disabled={adjusting}
              inputProps={{ min: 1 }}
            />

            <TextField
              fullWidth
              label={t('adjustment.reason')}
              multiline
              rows={3}
              value={adjustmentReason}
              onChange={(e) => setAdjustmentReason(e.target.value)}
              sx={{ mt: 2 }}
              disabled={adjusting}
              placeholder={t('adjustment.reasonPlaceholder')}
            />

            {adjustmentType === 'decrease' && selectedItem && adjustmentQty > selectedItem.available && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                {t('adjustment.warning')}
              </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAdjustDialogOpen(false)} disabled={adjusting}>
            {t('adjustment.cancel')}
          </Button>
          <Button
            variant="contained"
            onClick={handleAdjustStock}
            disabled={adjusting || adjustmentQty <= 0}
            color={adjustmentType === 'increase' ? 'success' : 'error'}
          >
            {adjusting ? <CircularProgress size={24} /> : t('adjustment.confirm')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Movement History Dialog */}
      <Dialog
        open={movementDialogOpen}
        onClose={() => setMovementDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {t('movementHistory.title', { productName: selectedItem?.product.name || '' })}
          <IconButton
            aria-label={t('common.actions.close')}
            onClick={() => setMovementDialogOpen(false)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {movementLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : selectedMovements.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography color="text.secondary">{t('movementHistory.noHistory')}</Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t('movementHistory.date')}</TableCell>
                    <TableCell>{t('movementHistory.type')}</TableCell>
                    <TableCell align="right">{t('movementHistory.change')}</TableCell>
                    <TableCell align="right">{t('movementHistory.newQty')}</TableCell>
                    <TableCell>{t('movementHistory.notes')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {selectedMovements.map((movement) => (
                    <TableRow key={movement.id}>
                      <TableCell>
                        {new Date(movement.createdAt).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={t(`movement.types.${movement.type}` as any)}
                          color={getMovementTypeColor(movement.type)}
                        />
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{
                          color: movement.quantity > 0 ? 'success.main' : 'error.main',
                          fontWeight: 'bold',
                        }}
                      >
                        {movement.quantity > 0 ? '+' : ''}
                        {movement.quantity}
                      </TableCell>
                      <TableCell align="right">{movement.newQty}</TableCell>
                      <TableCell>{movement.notes || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMovementDialogOpen(false)}>{t('movementHistory.close')}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
