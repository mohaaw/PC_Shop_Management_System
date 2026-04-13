import { Box, Grid, Stack, Typography, Button, Chip, Card, CardContent, Paper, LinearProgress } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import {
  ShoppingCart,
  PointOfSale,
  People,
  Inventory,
  Refresh,
  TrendingUp,
  Memory,
  Storage,
  Upgrade,
  Computer,
  CheckCircle,
  Warning,
} from '@mui/icons-material';
import { dashboardService, DashboardData } from '../services/dashboardService';
import {
  StatCard,
  RevenueCards,
  TopProducts,
  RecentSales,
  DashboardSkeleton,
  ErrorState,
} from '../components/dashboard';
import { formatCurrency, formatNumber } from '../utils/format';
import { isDebugMode, debugLog, debugError } from '../utils/debugMode';
import { useAppTranslation } from '../contexts/LocaleContext';

/**
 * Dashboard - Main dashboard page with real-time data
 *
 * Features:
 * - Real-time sales, orders, customers, and inventory stats
 * - Revenue overview with growth indicators
 * - Top products table
 * - Recent sales list
 * - Auto-refresh every 60 seconds
 * - Manual refresh button
 * - Loading skeletons
 * - Error handling with retry
 *
 * Debug Mode:
 * - Add ?debug=true to URL for detailed logging
 * - Shows extended loading states
 * - Logs all hook executions and data flow
 */
export default function Dashboard() {
  const { t, ready, i18n } = useAppTranslation('dashboard');

  // ============================================
  // CRITICAL DEBUG: Inspect actual resource bundle content
  // ============================================
  const dashboardBundle = i18n.getResourceBundle('en', 'dashboard');
  console.log('[Dashboard CRITICAL] t("dashboard.title"):', t('title'));
  console.log('[Dashboard CRITICAL] ready:', ready);
  console.log('[Dashboard CRITICAL] i18n.language:', i18n.language);
  console.log('[Dashboard CRITICAL] dashboard bundle CONTENT:', JSON.stringify(dashboardBundle, null, 2));
  console.log('[Dashboard CRITICAL] dashboard bundle keys:', dashboardBundle ? Object.keys(dashboardBundle) : 'MISSING');
  console.log('[Dashboard CRITICAL] defaultNS:', i18n.options.defaultNS);
  console.log('[Dashboard CRITICAL] useTranslation was called with ns:', 'dashboard');

  // ============================================
  // DEBUG LOGGING - Component Start
  // ============================================
  const debugMode = isDebugMode();

  debugLog('========================================');
  debugLog('[Dashboard] Component rendering...');
  debugLog('[Dashboard] Debug mode:', debugMode ? 'ENABLED' : 'disabled');
  debugLog('[Dashboard] URL:', window.location.href);
  debugLog('[Dashboard] Current time:', new Date().toISOString());
  debugLog('[Dashboard] Translations ready:', ready);

  // ============================================
  // HOOK EXECUTION LOGGING
  // ============================================
  debugLog('[Dashboard] Before useQuery hook - setting up dashboard query');

  const {
    data,
    isLoading,
    error,
    isRefetching,
    refetch,
    status,
    fetchStatus,
    failureCount,
  } = useQuery<DashboardData, Error>({
    queryKey: ['dashboard'],
    queryFn: async () => {
      debugLog('[Dashboard] queryFn executing - fetching dashboard data...');
      debugLog('[Dashboard] API endpoint: /reports/dashboard');
      try {
        const result = await dashboardService.getDashboardData();
        debugLog('[Dashboard] queryFn success - data received:', {
          hasSales: !!result?.sales,
          hasOrders: !!result?.orders,
          hasCustomers: !!result?.customers,
          hasInventory: !!result?.inventory,
          hasRevenue: !!result?.revenue,
          topProductsCount: result?.topProducts?.length || 0,
          recentSalesCount: result?.recentSales?.length || 0,
        });
        return result;
      } catch (err) {
        debugError('[Dashboard] queryFn error - fetch failed:', err);
        throw err;
      }
    },
    refetchInterval: 60000, // Refresh every 60 seconds
    retry: 3, // Retry up to 3 times on failure
    retryDelay: (attemptIndex: number) => {
      // Exponential backoff: 1s, 2s, 4s, capped at 30s
      return Math.min(1000 * Math.pow(2, attemptIndex), 30000);
    },
    staleTime: 30000, // Consider data fresh for 30 seconds
    networkMode: 'online', // Only fetch when online
    throwOnError: false, // Prevent React Query from throwing to generic ErrorBoundary
  });

  // ============================================
  // ERROR LOGGING EFFECT
  // ============================================
  useEffect(() => {
    if (error) {
      debugError('[Dashboard] useQuery error detected:', {
        error: error,
        message: error.message,
        stack: error.stack,
        name: error.name,
        failureCount,
      });
    }
  }, [error, failureCount]);

  useEffect(() => {
    if (data) {
      debugLog('[Dashboard] useQuery onSuccess - data loaded successfully:', {
        salesToday: (data as DashboardData).sales.today,
        ordersToday: (data as DashboardData).orders.today,
        customersTotal: (data as DashboardData).customers.total,
        inventoryAlerts: (data as DashboardData).inventory.lowStock + (data as DashboardData).inventory.outOfStock,
      });
    }
  }, [data]);

  debugLog('[Dashboard] After useQuery hook - state:', {
    status,
    fetchStatus,
    isLoading,
    hasError: !!error,
    hasData: !!data,
    isRefetching,
    failureCount,
  });

  // ============================================
  // REFRESH HANDLER LOGGING
  // ============================================
  const handleRefresh = () => {
    debugLog('[Dashboard] handleRefresh called - manual refresh triggered');
    debugLog('[Dashboard] Current error state:', error ? error.message : 'no error');
    debugLog('[Dashboard] Current data state:', data ? 'data exists' : 'no data');
    refetch();
  };

  // ============================================
  // LOADING STATE LOGGING
  // ============================================
  debugLog('[Dashboard] Checking loading state...');
  if (isLoading || !ready) {
    debugLog('[Dashboard] LOADING - returning skeleton');
    debugLog('[Dashboard] fetchStatus:', fetchStatus);
    debugLog('[Dashboard] status:', status);
    debugLog('[Dashboard] translationsReady:', ready);
    return <DashboardSkeleton />;
  }
  debugLog('[Dashboard] Not loading - continuing...');

  // ============================================
  // ERROR STATE LOGGING
  // ============================================
  debugLog('[Dashboard] Checking error state...');
  if (error) {
    debugError('========================================');
    debugError('[Dashboard] ERROR DETECTED!');
    debugError('[Dashboard] Full error object:', error);
    debugError('[Dashboard] Error message:', error.message);
    debugError('[Dashboard] Error stack:', error.stack);
    debugError('[Dashboard] Error name:', error.name);
    debugError('[Dashboard] Failure count:', failureCount);
    debugError('[Dashboard] Fetch status:', fetchStatus);
    debugError('[Dashboard] Query status:', status);
    
    // Log additional context for debugging
    if ('cause' in error) {
      debugError('[Dashboard] Error cause:', (error as Error & { cause?: unknown }).cause);
    }
    
    // Try to extract network error details
    if (error.message.includes('Network') || error.message.includes('fetch')) {
      debugError('[Dashboard] Likely network error - check API server status');
      debugError('[Dashboard] API base URL:', import.meta.env.VITE_API_URL || 'not configured');
    }
    
    debugError('========================================');
    
    return <ErrorState error={error} onRetry={handleRefresh} />;
  }
  debugLog('[Dashboard] No error - continuing...');

  // ============================================
  // NO DATA STATE LOGGING
  // ============================================
  debugLog('[Dashboard] Checking data existence...');
  if (!data) {
    debugError('[Dashboard] NO DATA - data is null/undefined after loading completed');
    debugLog('[Dashboard] This could mean:');
    debugLog('[Dashboard] 1. API returned null/undefined');
    debugLog('[Dashboard] 2. Query was cancelled');
    debugLog('[Dashboard] 3. Query failed silently');
    debugLog('[Dashboard] status:', status);
    debugLog('[Dashboard] fetchStatus:', fetchStatus);
    
    const noDataError = new Error('No data available - API returned empty response');
    (noDataError as Error & { context?: unknown }).context = {
      status,
      fetchStatus,
      failureCount,
      isLoading,
    };
    
    return (
      <ErrorState
        error={noDataError}
        onRetry={handleRefresh}
      />
    );
  }
  debugLog('[Dashboard] Data exists - rendering dashboard');
  debugLog('[Dashboard] Data summary:', {
    salesToday: (data as DashboardData)?.sales?.today,
    ordersToday: (data as DashboardData)?.orders?.today,
    customersTotal: (data as DashboardData)?.customers?.total,
    topProductsCount: (data as DashboardData)?.topProducts?.length || 0,
    recentSalesCount: (data as DashboardData)?.recentSales?.length || 0,
  });
  debugLog('[Dashboard] ========================================');

  // ============================================
  // DATA VALIDATION - Ensure all required data exists
  // ============================================
  // Safe accessors with fallbacks to prevent crashes
  const safeSales = (data as DashboardData)?.sales || { today: 0, yesterday: 0, change: 0 };
  const safeOrders = (data as DashboardData)?.orders || { today: 0, yesterday: 0, change: 0 };
  const safeCustomers = (data as DashboardData)?.customers || { total: 0, active: 0, newThisMonth: 0 };
  const safeInventory = (data as DashboardData)?.inventory || { totalProducts: 0, lowStock: 0, outOfStock: 0 };
  const safeRevenue = (data as DashboardData)?.revenue || { today: 0, thisWeek: 0, thisMonth: 0, growth: 0 };
  const safeTopProducts = (data as DashboardData)?.topProducts || [];
  const safeRecentSales = (data as DashboardData)?.recentSales || [];

  // Build stats array from real data with safe accessors
  const stats = [
    {
      title: t('stats.todaySales'),
      value: formatCurrency(safeSales.today),
      change: safeSales.change / 100,
      icon: ShoppingCart,
      subtitle: `${t('stats.yesterday')}: ${formatCurrency(safeSales.yesterday)}`,
    },
    {
      title: t('stats.orders'),
      value: formatNumber(safeOrders.today),
      change: safeOrders.change / 100,
      icon: PointOfSale,
      subtitle: `${t('stats.yesterday')}: ${formatNumber(safeOrders.yesterday)}`,
    },
    {
      title: t('stats.customers'),
      value: formatNumber(safeCustomers.total),
      change: ((safeCustomers.newThisMonth / (safeCustomers.total || 1)) || 0) * 100 / 100,
      icon: People,
      subtitle: `${safeCustomers.active} ${t('stats.active')}`,
    },
    {
      title: t('stats.inventoryAlerts'),
      value: formatNumber(safeInventory.lowStock + safeInventory.outOfStock),
      change: -((safeInventory.outOfStock / (safeInventory.totalProducts || 1)) * 100) / 100,
      icon: Inventory,
      subtitle: `${safeInventory.outOfStock} ${t('stats.outOfStock')}`,
      inverse: true,
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      {/* Page Header */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 3 }}
      >
        <Stack spacing={0.5}>
          <Typography variant="h4" fontWeight="bold">
            {t('title')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('welcomeBack')}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1} alignItems="center">
          <Chip
            label={t('live')}
            size="small"
            color="success"
            variant="outlined"
            sx={{ mr: 1 }}
          />
          <Button
            variant="outlined"
            size="small"
            startIcon={
              <Refresh sx={{ animation: isRefetching ? 'spin 1s linear infinite' : 'none' }} />
            }
            onClick={handleRefresh}
            disabled={isRefetching}
          >
            {isRefetching ? t('refreshing') : t('refresh')}
          </Button>
        </Stack>
      </Stack>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <StatCard
              title={stat.title}
              value={stat.value}
              change={stat.change}
              icon={stat.icon}
              subtitle={stat.subtitle}
              inverse={stat.inverse}
            />
          </Grid>
        ))}
      </Grid>

      {/* Revenue Cards */}
      <RevenueCards
        revenue={{
          today: safeRevenue.today,
          thisWeek: safeRevenue.thisWeek,
          thisMonth: safeRevenue.thisMonth,
          growth: safeRevenue.growth / 100,
        }}
      />

      {/* Two Column Layout: Top Products + Recent Sales */}
      <Grid container spacing={3} sx={{ mt: 0 }}>
        <Grid item xs={12} lg={8}>
          <TopProducts
            products={safeTopProducts.map((p: { id: string; name: string; sales: number; revenue: number }) => ({
              id: p.id,
              name: p.name,
              sales: p.sales,
              revenue: p.revenue,
            }))}
          />
        </Grid>
        <Grid item xs={12} lg={4}>
          <RecentSales
            sales={safeRecentSales.map((s: { id: string; invoiceNumber: string; customerName: string; amount: number; date: string }) => ({
              id: s.id,
              invoiceNumber: s.invoiceNumber,
              customerName: s.customerName,
              amount: s.amount,
              date: s.date,
              status: 'completed' as const,
            }))}
          />
        </Grid>
      </Grid>

      {/* Product Insights Section */}
      <Typography variant="h6" fontWeight="600" sx={{ mt: 4, mb: 2 }}>
        {t('productInsights.title')}
      </Typography>
      <Grid container spacing={3}>
        {/* Products with Upgrade Potential */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2,
                    bgcolor: 'success.light',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'success.dark',
                  }}
                >
                  <Upgrade />
                </Box>
                <Box>
                  <Typography variant="subtitle1" fontWeight="600">
                    {t('productInsights.upgradeOpportunities')}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {t('productInsights.upgradeSubtitle')}
                  </Typography>
                </Box>
              </Box>
              <Paper
                sx={{
                  p: 2.5,
                  bgcolor: 'success.50',
                  borderRadius: 2,
                  mb: 2,
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    {t('productInsights.productsWithUpgradePotential')}
                  </Typography>
                  <Chip
                    label={t('productInsights.productsCount', { count: 12 })}
                    size="small"
                    sx={{ bgcolor: 'success.main', color: 'white', fontWeight: 600 }}
                  />
                </Box>
                <Box sx={{ display: 'flex', gap: 3, mb: 2 }}>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Memory fontSize="small" sx={{ color: 'success.main' }} />
                      <Typography variant="caption" color="text.secondary">
                        {t('productInsights.ramUpgradePotential')}
                      </Typography>
                    </Box>
                    <Typography variant="h5" fontWeight="700" color="success.main">
                      8 {t('productInsights.productsCount', { count: 8 })}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t('productInsights.productsWithEmptyRamSlots', { count: 8 })}
                    </Typography>
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Storage fontSize="small" sx={{ color: 'info.main' }} />
                      <Typography variant="caption" color="text.secondary">
                        {t('productInsights.storageUpgradePotential')}
                      </Typography>
                    </Box>
                    <Typography variant="h5" fontWeight="700" color="info.main">
                      10 {t('productInsights.productsCount', { count: 10 })}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t('productInsights.productsWithEmptyStorageSlots', { count: 10 })}
                    </Typography>
                  </Box>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={65}
                  sx={{ height: 8, borderRadius: 1, mb: 1 }}
                />
                <Typography variant="caption" color="text.secondary">
                  {t('productInsights.percentHaveUpgradePotential', { percent: 65 })}
                </Typography>
              </Paper>
              <Button
                variant="outlined"
                fullWidth
                startIcon={<Computer />}
                href="/products?filter=upgrade-potential"
                sx={{ borderRadius: 2 }}
              >
                {t('productInsights.viewAllProducts')}
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Inventory Health */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2,
                    bgcolor: 'warning.light',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'warning.dark',
                  }}
                >
                  <Inventory />
                </Box>
                <Box>
                  <Typography variant="subtitle1" fontWeight="600">
                    {t('inventoryHealth.title')}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {t('inventoryHealth.subtitle')}
                  </Typography>
                </Box>
              </Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Paper
                    sx={{
                      p: 2,
                      bgcolor: 'success.50',
                      borderRadius: 2,
                      textAlign: 'center',
                    }}
                  >
                    <CheckCircle sx={{ color: 'success.main', mb: 1 }} />
                    <Typography variant="h4" fontWeight="700" color="success.main">
                      {safeInventory.totalProducts - safeInventory.lowStock - safeInventory.outOfStock}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t('inventoryHealth.healthyStock')}
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper
                    sx={{
                      p: 2,
                      bgcolor: 'warning.50',
                      borderRadius: 2,
                      textAlign: 'center',
                    }}
                  >
                    <Warning sx={{ color: 'warning.main', mb: 1 }} />
                    <Typography variant="h4" fontWeight="700" color="warning.main">
                      {safeInventory.lowStock}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t('inventoryHealth.lowStock')}
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper
                    sx={{
                      p: 2,
                      bgcolor: 'error.50',
                      borderRadius: 2,
                      textAlign: 'center',
                    }}
                  >
                    <Inventory sx={{ color: 'error.main', mb: 1 }} />
                    <Typography variant="h4" fontWeight="700" color="error.main">
                      {safeInventory.outOfStock}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t('inventoryHealth.outOfStock')}
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper
                    sx={{
                      p: 2,
                      bgcolor: 'primary.50',
                      borderRadius: 2,
                      textAlign: 'center',
                    }}
                  >
                    <TrendingUp sx={{ color: 'primary.main', mb: 1 }} />
                    <Typography variant="h4" fontWeight="700" color="primary.main">
                      {safeInventory.totalProducts}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t('inventoryHealth.totalProducts')}
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
              <Button
                variant="outlined"
                fullWidth
                startIcon={<Inventory />}
                href="/products?filter=low-stock"
                sx={{ borderRadius: 2, mt: 2 }}
              >
                {t('inventoryHealth.manageInventory')}
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>
        {t('quickActions.title')}
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={6} sm={3}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<PointOfSale />}
            href="/pos"
            sx={{ py: 2 }}
          >
            {t('quickActions.newSale')}
          </Button>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<Inventory />}
            href="/products"
            sx={{ py: 2 }}
          >
            {t('quickActions.addProduct')}
          </Button>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<People />}
            href="/customers"
            sx={{ py: 2 }}
          >
            {t('quickActions.addCustomer')}
          </Button>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<TrendingUp />}
            href="/reports"
            sx={{ py: 2 }}
          >
            {t('quickActions.viewReports')}
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
}
