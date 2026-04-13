import { useState, useEffect } from 'react';
import { useAppTranslation } from '../contexts/LocaleContext';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  AttachMoney,
  ShoppingCart,
  People,
  Inventory,
  Download,
  Refresh,
} from '@mui/icons-material';
import {
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { reportsService, type SalesReportData, type InventoryReportData, type CustomerReportData, type EmployeeReportData } from '../services/reportsService';

const COLORS = ['#1976d2', '#2196f3', '#4caf50', '#ff9800', '#f44336', '#9c27b0', '#00bcd4', '#ff5722'];

type ReportType = 'sales' | 'inventory' | 'customers' | 'employees' | 'financial';
type Period = 'today' | 'yesterday' | 'week' | 'month' | 'quarter' | 'year';

export default function Reports() {
  const { t } = useAppTranslation('reports');
  const [reportType, setReportType] = useState<ReportType>('sales');
  const [period, setPeriod] = useState<Period>('month');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Report data states
  const [salesData, setSalesData] = useState<SalesReportData | null>(null);
  const [inventoryData, setInventoryData] = useState<InventoryReportData | null>(null);
  const [customerData, setCustomerData] = useState<CustomerReportData | null>(null);
  const [employeeData, setEmployeeData] = useState<EmployeeReportData | null>(null);

  useEffect(() => {
    loadReportData();
  }, [reportType, period]);

  const loadReportData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      switch (reportType) {
        case 'sales': {
          const sales = await reportsService.getSalesReport(period);
          setSalesData(sales);
          break;
        }
        case 'inventory': {
          const inventory = await reportsService.getInventoryReport();
          setInventoryData(inventory);
          break;
        }
        case 'customers': {
          const customers = await reportsService.getCustomerReport(period);
          setCustomerData(customers);
          break;
        }
        case 'employees': {
          const employees = await reportsService.getEmployeeReport(period);
          setEmployeeData(employees);
          break;
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || t('messages.failedToLoad'));
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const result = await reportsService.exportReport(reportType, period, 'csv');
      // Create download link
      const blob = new Blob([result.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = result.filename;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.response?.data?.message || t('messages.failedToExport'));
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

  const formatPercent = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  // Transform sales by period for charts
  const getSalesChartData = () => {
    if (!salesData) return [];
    return salesData.salesByPeriod.map((item: any) => ({
      name: new Date(item.period).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      revenue: item.revenue,
      orders: item.orders,
      profit: item.profit,
    }));
  };

  // Transform payment method data for pie chart
  const getPaymentMethodData = () => {
    if (!salesData) return [];
    return salesData.paymentMethodBreakdown.map((item: any) => ({
      name: item.method.charAt(0).toUpperCase() + item.method.slice(1).replace('_', ' '),
      value: item.amount,
      count: item.count,
    }));
  };

  // Transform inventory by category for bar chart
  const getInventoryCategoryData = () => {
    if (!inventoryData) return [];
    return inventoryData.inventoryByCategory.map((item: any) => ({
      name: item.name,
      quantity: item.quantity,
      value: item.value,
    }));
  };

  // Transform customer tier data for pie chart
  const getCustomerTierData = () => {
    if (!customerData) return [];
    return customerData.customersByTier.map((item: any) => ({
      name: item.tier.charAt(0).toUpperCase() + item.tier.slice(1),
      value: item.count,
      revenue: item.revenue,
    }));
  };

  // Render summary cards based on report type
  const renderSummaryCards = () => {
    if (reportType === 'sales' && salesData) {
      return (
        <>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <AttachMoney sx={{ color: 'success.main', mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    {t('sales.totalRevenue')}
                  </Typography>
                </Box>
                <Typography variant="h4">{formatCurrency(salesData.summary.totalRevenue)}</Typography>
                <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
                  {formatNumber(salesData.summary.totalOrders)} {t('sales.orders')}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <ShoppingCart sx={{ color: 'primary.main', mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    {t('sales.totalOrders')}
                  </Typography>
                </Box>
                <Typography variant="h4">{formatNumber(salesData.summary.totalOrders)}</Typography>
                <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
                  {t('sales.avg')}: {formatCurrency(salesData.summary.averageOrderValue)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Inventory sx={{ color: 'warning.main', mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    {t('sales.itemsSold')}
                  </Typography>
                </Box>
                <Typography variant="h4">{formatNumber(salesData.summary.totalItems)}</Typography>
                <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
                  {t('sales.discount')}: {formatCurrency(salesData.summary.totalDiscount)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <TrendingUp sx={{ color: 'info.main', mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    {t('sales.totalProfit')}
                  </Typography>
                </Box>
                <Typography variant="h4">{formatCurrency(salesData.summary.totalProfit)}</Typography>
                <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
                  {t('sales.margin')}: {formatPercent((salesData.summary.totalProfit / salesData.summary.totalRevenue) * 100)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </>
      );
    }

    if (reportType === 'inventory' && inventoryData) {
      return (
        <>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Inventory sx={{ color: 'primary.main', mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    {t('inventory.totalProducts')}
                  </Typography>
                </Box>
                <Typography variant="h4">{formatNumber(inventoryData.summary.totalProducts)}</Typography>
                <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
                  {formatNumber(inventoryData.summary.totalQuantity)} {t('inventory.units')}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <AttachMoney sx={{ color: 'success.main', mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    {t('inventory.inventoryValue')}
                  </Typography>
                </Box>
                <Typography variant="h4">{formatCurrency(inventoryData.summary.totalValue)}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <TrendingDown sx={{ color: 'warning.main', mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    {t('inventory.lowStockItems')}
                  </Typography>
                </Box>
                <Typography variant="h4" color="warning.main">{formatNumber(inventoryData.summary.lowStockItems)}</Typography>
                <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
                  {t('inventory.needReorder')}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <TrendingDown sx={{ color: 'error.main', mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    {t('inventory.outOfStock')}
                  </Typography>
                </Box>
                <Typography variant="h4" color="error.main">{formatNumber(inventoryData.summary.outOfStockItems)}</Typography>
                <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
                  {t('inventory.critical')}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </>
      );
    }

    if (reportType === 'customers' && customerData) {
      return (
        <>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <People sx={{ color: 'primary.main', mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    {t('customers.totalCustomers')}
                  </Typography>
                </Box>
                <Typography variant="h4">{formatNumber(customerData.summary.totalCustomers)}</Typography>
                <Typography color="success.main" variant="body2" sx={{ mt: 1 }}>
                  +{formatNumber(customerData.summary.newCustomers)} {t('customers.new')}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <AttachMoney sx={{ color: 'success.main', mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    {t('customers.totalRevenue')}
                  </Typography>
                </Box>
                <Typography variant="h4">{formatCurrency(customerData.summary.totalRevenue)}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <ShoppingCart sx={{ color: 'info.main', mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    {t('customers.activeCustomers')}
                  </Typography>
                </Box>
                <Typography variant="h4">{formatNumber(customerData.summary.activeCustomers)}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <TrendingUp sx={{ color: 'warning.main', mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    {t('customers.avgCustomerValue')}
                  </Typography>
                </Box>
                <Typography variant="h4">{formatCurrency(customerData.summary.averageCustomerValue)}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </>
      );
    }

    if (reportType === 'employees' && employeeData) {
      return (
        <>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <People sx={{ color: 'primary.main', mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    {t('employees.totalEmployees')}
                  </Typography>
                </Box>
                <Typography variant="h4">{formatNumber(employeeData.summary.totalEmployees)}</Typography>
                <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
                  {formatNumber(employeeData.summary.activeEmployees)} {t('employees.active')}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <AttachMoney sx={{ color: 'success.main', mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    {t('employees.totalSales')}
                  </Typography>
                </Box>
                <Typography variant="h4">{formatCurrency(employeeData.summary.totalSales)}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <TrendingUp sx={{ color: 'info.main', mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    {t('employees.avgPerEmployee')}
                  </Typography>
                </Box>
                <Typography variant="h4">{formatCurrency(employeeData.summary.averageSalesPerEmployee)}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <AttachMoney sx={{ color: 'warning.main', mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    {t('employees.totalCommission')}
                  </Typography>
                </Box>
                <Typography variant="h4">{formatCurrency(employeeData.summary.totalCommission)}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </>
      );
    }

    return null;
  };

  // Render charts based on report type
  const renderCharts = () => {
    if (loading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      );
    }

    if (reportType === 'sales' && salesData) {
      const salesChartData = getSalesChartData();
      const paymentData = getPaymentMethodData();

      return (
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {t('sales.salesTrend')}
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={salesChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip
                    formatter={(value: any, name: any) => {
                      if (name === 'Revenue' || name === 'Profit') {
                        return formatCurrency(value as number);
                      }
                      return value;
                    }}
                  />
                  <Legend />
                  <Area yAxisId="left" type="monotone" dataKey="revenue" stroke="#1976d2" fill="#1976d2" fillOpacity={0.3} name={t('sales.revenue')} />
                  <Area yAxisId="left" type="monotone" dataKey="profit" stroke="#4caf50" fill="#4caf50" fillOpacity={0.3} name={t('sales.profit')} />
                  <Line yAxisId="right" type="monotone" dataKey="orders" stroke="#ff9800" name={t('sales.orders_col')} />
                </AreaChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {t('sales.paymentMethods')}
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={paymentData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {paymentData.map((_: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: any) => formatCurrency(value as number)} />
                </PieChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>

          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {t('sales.topProducts')}
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('sales.product')}</TableCell>
                      <TableCell>{t('sales.sku')}</TableCell>
                      <TableCell align="right">{t('sales.quantity')}</TableCell>
                      <TableCell align="right">{t('sales.revenue')}</TableCell>
                      <TableCell align="right">{t('sales.profit')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {salesData.topProducts.slice(0, 5).map((product: any) => (
                      <TableRow key={product.productId}>
                        <TableCell>{product.name}</TableCell>
                        <TableCell>{product.sku}</TableCell>
                        <TableCell align="right">{formatNumber(product.quantitySold)}</TableCell>
                        <TableCell align="right">{formatCurrency(product.revenue)}</TableCell>
                        <TableCell align="right" sx={{ color: product.profit >= 0 ? 'success.main' : 'error.main' }}>
                          {formatCurrency(product.profit)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>

          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {t('sales.employeePerformance')}
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('employees.employee')}</TableCell>
                      <TableCell align="right">{t('employees.sales')}</TableCell>
                      <TableCell align="right">{t('employees.orders')}</TableCell>
                      <TableCell align="right">{t('employees.commission')}</TableCell>
                      <TableCell align="right">{t('employees.avgOrder')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {salesData.employeePerformance.slice(0, 5).map((emp: any) => (
                      <TableRow key={emp.employeeId}>
                        <TableCell>{emp.name}</TableCell>
                        <TableCell align="right">{formatCurrency(emp.sales)}</TableCell>
                        <TableCell align="right">{formatNumber(emp.orders)}</TableCell>
                        <TableCell align="right">{formatCurrency(emp.commission)}</TableCell>
                        <TableCell align="right">{formatCurrency(emp.sales / emp.orders)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>
        </Grid>
      );
    }

    if (reportType === 'inventory' && inventoryData) {
      const categoryData = getInventoryCategoryData();

      return (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {t('inventory.inventoryByCategory')}
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip formatter={(value: any, name: any) => name === 'Value' ? formatCurrency(value as number) : formatNumber(value as number)} />
                  <Legend />
                  <Bar yAxisId="left" dataKey="quantity" fill="#1976d2" name={t('inventory.quantity')} />
                  <Bar yAxisId="right" dataKey="value" fill="#4caf50" name={t('inventory.value')} />
                </BarChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {t('inventory.inventoryAging')}
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={inventoryData.inventoryAging}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ ageRange, percent }) => `${ageRange} (${(percent * 100).toFixed(0)}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {inventoryData.inventoryAging.map((_: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>

          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {t('inventory.lowStockProducts')}
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('inventory.product')}</TableCell>
                      <TableCell>{t('inventory.sku')}</TableCell>
                      <TableCell align="right">{t('inventory.currentStock')}</TableCell>
                      <TableCell align="right">{t('inventory.minLevel')}</TableCell>
                      <TableCell align="right">{t('inventory.reorderQty')}</TableCell>
                      <TableCell align="right">{t('inventory.status')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {inventoryData.lowStockProducts.slice(0, 10).map((product: any) => (
                      <TableRow key={product.productId}>
                        <TableCell>{product.name}</TableCell>
                        <TableCell>{product.sku}</TableCell>
                        <TableCell align="right" sx={{ color: product.currentStock === 0 ? 'error.main' : 'warning.main' }}>
                          {formatNumber(product.currentStock)}
                        </TableCell>
                        <TableCell align="right">{formatNumber(product.minStockLevel)}</TableCell>
                        <TableCell align="right">{formatNumber(product.reorderQuantity)}</TableCell>
                        <TableCell>
                          <Chip
                            label={product.currentStock === 0 ? t('inventory.outOfStockLabel') : t('inventory.lowStockLabel')}
                            color={product.currentStock === 0 ? 'error' : 'warning'}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>
        </Grid>
      );
    }

    if (reportType === 'customers' && customerData) {
      const tierData = getCustomerTierData();

      return (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {t('customers.customersByTier')}
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={tierData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {tierData.map((_: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {t('customers.customerRetention')}
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', height: 300 }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h3" color="success.main">
                    {formatPercent(customerData.customerRetention.retentionRate)}
                  </Typography>
                  <Typography color="text.secondary">{t('customers.retentionRate')}</Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h3" color="error.main">
                    {formatPercent(customerData.customerRetention.churnRate)}
                  </Typography>
                  <Typography color="text.secondary">{t('customers.churnRate')}</Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h3" color="info.main">
                    {formatPercent(customerData.customerRetention.repeatCustomerRate)}
                  </Typography>
                  <Typography color="text.secondary">{t('customers.repeatRate')}</Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>

          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {t('customers.topCustomers')}
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('customers.customer')}</TableCell>
                      <TableCell>{t('customers.contact')}</TableCell>
                      <TableCell align="right">{t('customers.totalSpent')}</TableCell>
                      <TableCell align="right">{t('customers.orders')}</TableCell>
                      <TableCell align="right">{t('customers.avgOrder')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {customerData.topCustomers.slice(0, 10).map((customer: any) => (
                      <TableRow key={customer.customerId}>
                        <TableCell>{customer.name}</TableCell>
                        <TableCell>{customer.email || customer.phone || '-'}</TableCell>
                        <TableCell align="right">{formatCurrency(customer.totalSpent)}</TableCell>
                        <TableCell align="right">{formatNumber(customer.orders)}</TableCell>
                        <TableCell align="right">{formatCurrency(customer.totalSpent / customer.orders)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>
        </Grid>
      );
    }

    if (reportType === 'employees' && employeeData) {
      return (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {t('employees.salesByEmployee')}
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={employeeData.salesByEmployee.slice(0, 10)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip formatter={(value: any, name: any) => name === 'Sales' || name === 'Commission' ? formatCurrency(value as number) : value} />
                  <Legend />
                  <Bar dataKey="sales" fill="#1976d2" name={t('employees.sales')} />
                  <Bar dataKey="commission" fill="#4caf50" name={t('employees.commission')} />
                </BarChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {t('employees.attendanceSummary')}
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('employees.employee')}</TableCell>
                      <TableCell align="right">{t('employees.present')}</TableCell>
                      <TableCell align="right">{t('employees.absent')}</TableCell>
                      <TableCell align="right">{t('employees.late')}</TableCell>
                      <TableCell align="right">{t('employees.rate')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {employeeData.attendance.slice(0, 10).map((emp: any) => (
                      <TableRow key={emp.employeeId}>
                        <TableCell>{emp.name}</TableCell>
                        <TableCell align="right" sx={{ color: 'success.main' }}>{emp.presentDays}</TableCell>
                        <TableCell align="right" sx={{ color: 'error.main' }}>{emp.absentDays}</TableCell>
                        <TableCell align="right" sx={{ color: 'warning.main' }}>{emp.lateDays}</TableCell>
                        <TableCell align="right">
                          <Chip 
                            label={formatPercent(emp.attendanceRate)}
                            color={emp.attendanceRate >= 90 ? 'success' : emp.attendanceRate >= 75 ? 'warning' : 'error'}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {t('employees.commissionSummary')}
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('employees.employee')}</TableCell>
                      <TableCell align="right">{t('employees.total')}</TableCell>
                      <TableCell align="right">{t('employees.paid')}</TableCell>
                      <TableCell align="right">{t('employees.pending')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {employeeData.commissionDetails.slice(0, 10).map((emp: any) => (
                      <TableRow key={emp.employeeId}>
                        <TableCell>{emp.name}</TableCell>
                        <TableCell align="right">{formatCurrency(emp.totalCommission)}</TableCell>
                        <TableCell align="right" sx={{ color: 'success.main' }}>{formatCurrency(emp.paidCommission)}</TableCell>
                        <TableCell align="right" sx={{ color: 'warning.main' }}>{formatCurrency(emp.pendingCommission)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>
        </Grid>
      );
    }

    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="text.secondary">
          {t('noData')}
        </Typography>
      </Paper>
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">{t('title')}</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>{t('labels.reportType')}</InputLabel>
            <Select
              value={reportType}
              label={t('labels.reportType')}
              onChange={(e) => setReportType(e.target.value as ReportType)}
            >
              <MenuItem value="sales">{t('types.sales')}</MenuItem>
              <MenuItem value="inventory">{t('types.inventory')}</MenuItem>
              <MenuItem value="customers">{t('types.customers')}</MenuItem>
              <MenuItem value="employees">{t('types.employees')}</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>{t('labels.period')}</InputLabel>
            <Select
              value={period}
              label={t('labels.period')}
              onChange={(e) => setPeriod(e.target.value as Period)}
            >
              <MenuItem value="today">{t('periods.today')}</MenuItem>
              <MenuItem value="yesterday">{t('periods.yesterday')}</MenuItem>
              <MenuItem value="week">{t('periods.week')}</MenuItem>
              <MenuItem value="month">{t('periods.month')}</MenuItem>
              <MenuItem value="quarter">{t('periods.quarter')}</MenuItem>
              <MenuItem value="year">{t('periods.year')}</MenuItem>
            </Select>
          </FormControl>
          <Button variant="outlined" startIcon={<Refresh />} onClick={loadReportData} disabled={loading}>
            {t('labels.refresh')}
          </Button>
          <Button variant="contained" startIcon={<Download />} onClick={handleExport} disabled={loading}>
            {t('labels.export')}
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {renderSummaryCards()}
      </Grid>

      {/* Charts and Tables */}
      {renderCharts()}
    </Box>
  );
}
