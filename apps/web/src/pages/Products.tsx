import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  IconButton,
  Chip,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Grid,
  Card,
  CardContent,
  Alert,
  Snackbar,
  Tooltip,
  Skeleton,
  Stack,
  Link,
  ToggleButtonGroup,
  ToggleButton,
  Divider,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Search,
  Warning,
  Inventory,
  TrendingUp,
  Category,
  LocalOffer,
  ViewModule,
  ViewList,
  FilterList,
  ClearAll,
  ArrowUpward,
  ArrowDownward,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAppTranslation } from '../contexts/LocaleContext';
import productService, {
  Product,
  ProductCondition,
  CreateProductDto,
  UpdateProductDto,
} from '../services/productService';
import ProductFormDialog, { ProductFormData } from '../components/ProductFormDialog';
import ProductCard from '../components/ProductCard';
import ProductDetailDialog from '../components/ProductDetailDialog';

// ============================================================================
// TYPES
// ============================================================================

interface FilterState {
  searchQuery: string;
  categoryFilter: string;
  brandFilter: string;
  conditionFilter: string;
  stockFilter: string;
  sortBy: 'name' | 'sku' | 'sellingPrice' | 'createdAt';
  sortOrder: 'asc' | 'desc';
  viewMode: 'grid' | 'list';
}

interface ProductStats {
  totalProducts: number;
  lowStockCount: number;
  outOfStockCount: number;
  activeCount: number;
  totalValue: number;
}

interface Category {
  id: string;
  name: string;
}

interface Brand {
  id: string;
  name: string;
}

// ============================================================================
// HELPER COMPONENTS
// ============================================================================

function StatsCard({
  title,
  value,
  icon,
  color,
  loading,
  subtitle,
}: {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  loading?: boolean;
  subtitle?: string;
}) {
  if (loading) {
    return (
      <Card sx={{ height: '100%', borderRadius: 3, overflow: 'hidden' }}>
        <CardContent>
          <Skeleton variant="circular" width={40} height={40} sx={{ mb: 2 }} />
          <Skeleton variant="text" width="60%" />
          <Skeleton variant="text" width="40%" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      sx={{
        height: '100%',
        borderRadius: 3,
        overflow: 'hidden',
        border: 1,
        borderColor: 'divider',
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 6,
        },
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
            }}
          >
            {icon}
          </Box>
          {subtitle && (
            <Chip
              size="small"
              label={subtitle}
              sx={{
                bgcolor: `${color}20`,
                color: color,
                fontWeight: 600,
              }}
            />
          )}
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
          {title}
        </Typography>
        <Typography variant="h4" fontWeight="800">
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function Products() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { t } = useAppTranslation('products');

  // State
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    categoryFilter: 'all',
    brandFilter: 'all',
    conditionFilter: 'all',
    stockFilter: 'all',
    sortBy: 'name',
    sortOrder: 'asc',
    viewMode: 'grid',
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'warning' | 'info';
  }>({ open: false, message: '', severity: 'info' });
  const [showFilters, setShowFilters] = useState(true);

  // Check for authentication error
  const isAuthError = useCallback((error: unknown): boolean => {
    if (error instanceof Error) {
      const axiosError = error as { response?: { status?: number }; message?: string };
      return !!(axiosError.response?.status === 401 ||
             axiosError.message?.includes('Unauthorized') ||
             axiosError.message?.includes('authentication'));
    }
    return false;
  }, []);

  // Fetch products with filters
  const {
    data: productsData,
    isLoading: productsLoading,
    error: productsError,
    refetch,
  } = useQuery({
    queryKey: [
      'products',
      filters.searchQuery,
      filters.categoryFilter,
      filters.brandFilter,
      filters.conditionFilter,
      filters.stockFilter,
      filters.sortBy,
      filters.sortOrder,
    ],
    queryFn: () => {
      const params: Record<string, string | number | boolean> = {
        page: 1,
        limit: 100,
        isActive: true,
        includeSpecs: true,
        includeImages: true,
      };

      if (filters.searchQuery) {
        params.query = filters.searchQuery;
      }
      if (filters.categoryFilter !== 'all') {
        params.category = filters.categoryFilter;
      }
      if (filters.brandFilter !== 'all') {
        params.brand = filters.brandFilter;
      }
      if (filters.conditionFilter !== 'all') {
        params.condition = filters.conditionFilter as ProductCondition;
      }
      if (filters.stockFilter === 'low') {
        params.lowStock = true;
      } else if (filters.stockFilter === 'out') {
        params.outOfStock = true;
      }

      params.sortBy = filters.sortBy;
      params.sortOrder = filters.sortOrder;

      return productService.getProducts(params);
    },
    retry: (failureCount, error) => {
      if (isAuthError(error)) {
        return false;
      }
      return failureCount < 2;
    },
    retryDelay: 1000,
    staleTime: 60000,
    refetchOnWindowFocus: false,
    throwOnError: false,
  });

  // Show error state
  if (productsError) {
    const isAuthErr = isAuthError(productsError);

    return (
      <Box sx={{ p: 3 }}>
        <Paper
          elevation={3}
          sx={{
            p: 4,
            maxWidth: 600,
            mx: 'auto',
            textAlign: 'center',
            border: '1px solid',
            borderColor: isAuthErr ? 'warning.light' : 'error.light',
            borderRadius: 3,
          }}
        >
          <Box sx={{ mb: 2 }}>
            {isAuthErr ? (
              <Typography variant="h6" color="warning.main" gutterBottom>
                {t('messages.authenticationRequired')}
              </Typography>
            ) : (
              <Typography variant="h6" color="error.main" gutterBottom>
                {t('messages.failedToLoad')}
              </Typography>
            )}
          </Box>

          <Alert severity={isAuthErr ? 'warning' : 'error'} sx={{ mb: 3 }}>
            {isAuthErr
              ? t('messages.sessionExpired')
              : t('messages.failedToLoadDescription', { error: productsError instanceof Error ? productsError.message : 'Unknown error' })
            }
          </Alert>

          <Stack direction="row" spacing={2} justifyContent="center" sx={{ mb: 2 }}>
            {isAuthErr ? (
              <Button
                variant="contained"
                color="primary"
                onClick={() => navigate('/login')}
                sx={{ borderRadius: 2 }}
              >
                {t('actions.goToLogin')}
              </Button>
            ) : (
              <>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => refetch()}
                  disabled={productsLoading}
                  sx={{ borderRadius: 2 }}
                >
                  {t('actions.tryAgain')}
                </Button>
                <Button
                  variant="outlined"
                  color="secondary"
                  onClick={() => navigate('/')}
                  sx={{ borderRadius: 2 }}
                >
                  {t('actions.goToDashboard')}
                </Button>
              </>
            )}
          </Stack>

          <Typography variant="body2" color="text.secondary">
            {t('messages.makeSureServerRunning')}{' '}
            <Link href="http://localhost:3001" target="_blank" rel="noopener noreferrer">
              http://localhost:3001
            </Link>
          </Typography>
        </Paper>
      </Box>
    );
  }

  // Fetch categories for filter dropdown
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const allProducts = await productService.getProducts({ limit: 1000, isActive: true });
      const categoryMap = new Map<string, Category>();
      allProducts.data.forEach((p) => {
        if (p.category && !categoryMap.has(p.category.id)) {
          categoryMap.set(p.category.id, { id: p.category.id, name: p.category.name });
        }
      });
      return Array.from(categoryMap.values());
    },
    enabled: !!productsData,
    retry: 1,
  });

  // Fetch brands for filter dropdown
  const { data: brands = [] } = useQuery<Brand[]>({
    queryKey: ['brands'],
    queryFn: async () => {
      const allProducts = await productService.getProducts({ limit: 1000, isActive: true });
      const brandMap = new Map<string, Brand>();
      allProducts.data.forEach((p) => {
        if (p.brand && !brandMap.has(p.brand.id)) {
          brandMap.set(p.brand.id, { id: p.brand.id, name: p.brand.name });
        }
      });
      return Array.from(brandMap.values());
    },
    enabled: !!productsData,
    retry: 1,
  });

  // Calculate statistics
  const stats: ProductStats = useMemo(() => {
    const products = productsData?.data ?? [];
    const totalValue = products.reduce((acc, p) => {
      const qty = p.inventory?.totalQuantity ?? 0;
      const price = Number(p.sellingPrice) || 0;
      return acc + (qty * price);
    }, 0);

    return {
      totalProducts: products.length,
      lowStockCount: products.filter(
        (p) => {
          const totalQty = p.inventory?.totalQuantity ?? 0;
          const minStock = p.minStockLevel ?? 0;
          return totalQty <= minStock && totalQty > 0;
        }
      ).length,
      outOfStockCount: products.filter((p) => (p.inventory?.totalQuantity ?? 0) === 0).length,
      activeCount: products.filter((p) => p.isActive).length,
      totalValue,
    };
  }, [productsData]);

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: CreateProductDto) => productService.createProduct(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['brands'] });
      setSnackbar({ open: true, message: t('messages.createSuccess'), severity: 'success' });
      setDialogOpen(false);
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || t('messages.createError');
      setSnackbar({ open: true, message, severity: 'error' });
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProductDto }) =>
      productService.updateProduct(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setSnackbar({ open: true, message: t('messages.updateSuccess'), severity: 'success' });
      setDialogOpen(false);
      setEditingProduct(null);
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || t('messages.updateError');
      setSnackbar({ open: true, message, severity: 'error' });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => productService.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setSnackbar({ open: true, message: t('messages.deleteSuccess'), severity: 'success' });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || t('messages.deleteError');
      setSnackbar({ open: true, message, severity: 'error' });
    },
  });

  // Handlers
  const handleAddNew = () => {
    setEditingProduct(null);
    setDialogOpen(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setDialogOpen(true);
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(t('messages.confirmDelete', { name }))) {
      deleteMutation.mutate(id);
    }
  };

  const handleViewDetails = (productId: string) => {
    setSelectedProductId(productId);
    setDetailDialogOpen(true);
  };

  const handleDialogSubmit = (formData: ProductFormData) => {
    const submitData = {
      ...formData,
      taxRate: formData.taxRate || 0,
      trackSerial: formData.trackSerial || false,
      trackWarranty: formData.trackWarranty || false,
      warrantyMonths: formData.warrantyMonths || 0,
      minStockLevel: formData.minStockLevel || 0,
      reorderQuantity: formData.reorderQuantity || 0,
    };

    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setEditingProduct(null);
  };

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleClearFilters = () => {
    setFilters({
      searchQuery: '',
      categoryFilter: 'all',
      brandFilter: 'all',
      conditionFilter: 'all',
      stockFilter: 'all',
      sortBy: 'name',
      sortOrder: 'asc',
      viewMode: 'grid',
    });
  };

  const products = productsData?.data ?? [];
  const isLoading = productsLoading;

  const hasActiveFilters =
    filters.searchQuery !== '' ||
    filters.categoryFilter !== 'all' ||
    filters.brandFilter !== 'all' ||
    filters.conditionFilter !== 'all' ||
    filters.stockFilter !== 'all';

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight="800" gutterBottom>
            {t('title')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('subtitle')}
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<FilterList />}
            onClick={() => setShowFilters(!showFilters)}
            sx={{ borderRadius: 2 }}
          >
            {showFilters ? t('actions.hideFilters') : t('actions.showFilters')}
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAddNew}
            disabled={createMutation.isPending || updateMutation.isPending}
            sx={{ borderRadius: 2 }}
          >
            {t('actions.addProduct')}
          </Button>
        </Stack>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} lg={3}>
          <StatsCard
            title={t('stats.totalProducts')}
            value={stats.totalProducts}
            icon={<Category fontSize="large" />}
            color="#1976d2"
            loading={isLoading}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatsCard
            title={t('stats.lowStockCount')}
            value={stats.lowStockCount}
            icon={<Warning fontSize="large" />}
            color="#ed6c02"
            loading={isLoading}
            subtitle={t('stats.needsAttention')}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatsCard
            title={t('stats.outOfStockCount')}
            value={stats.outOfStockCount}
            icon={<Inventory fontSize="large" />}
            color="#d32f2f"
            loading={isLoading}
            subtitle={t('stats.critical')}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatsCard
            title={t('stats.totalValue')}
            value={`$${(stats.totalValue / 1000).toFixed(1)}K`}
            icon={<TrendingUp fontSize="large" />}
            color="#2e7d32"
            loading={isLoading}
            subtitle={t('stats.totalValueSubtitle')}
          />
        </Grid>
      </Grid>

      {/* Filters */}
      {showFilters && (
        <Paper
          sx={{
            p: 3,
            mb: 3,
            borderRadius: 3,
            border: 1,
            borderColor: 'divider',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="subtitle1" fontWeight="600">
              {t('filters.title')}
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <ToggleButtonGroup
                value={filters.viewMode}
                exclusive
                onChange={(_, value) => handleFilterChange('viewMode', value)}
                size="small"
              >
                <ToggleButton value="grid">
                  <ViewModule />
                </ToggleButton>
                <ToggleButton value="list">
                  <ViewList />
                </ToggleButton>
              </ToggleButtonGroup>
              <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>{t('filters.sortBy')}</InputLabel>
                <Select
                  value={filters.sortBy}
                  label={t('filters.sortBy')}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  endAdornment={
                    <IconButton
                      size="small"
                      onClick={() => handleFilterChange('sortOrder', filters.sortOrder === 'asc' ? 'desc' : 'asc')}
                      sx={{ mr: 1 }}
                    >
                      {filters.sortOrder === 'asc' ? <ArrowUpward /> : <ArrowDownward />}
                    </IconButton>
                  }
                >
                  <MenuItem value="name">{t('filters.sortByName')}</MenuItem>
                  <MenuItem value="sku">{t('filters.sortBySku')}</MenuItem>
                  <MenuItem value="sellingPrice">{t('filters.sortByPrice')}</MenuItem>
                  <MenuItem value="createdAt">{t('filters.sortByDate')}</MenuItem>
                </Select>
              </FormControl>
              {hasActiveFilters && (
                <Tooltip title={t('filters.clearAllFilters')}>
                  <IconButton onClick={handleClearFilters} color="primary">
                    <ClearAll />
                  </IconButton>
                </Tooltip>
              )}
            </Stack>
          </Box>

          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder={t('filters.searchPlaceholder')}
                value={filters.searchQuery}
                onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />
            </Grid>
            <Grid item xs={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>{t('filters.categoryLabel')}</InputLabel>
                <Select
                  value={filters.categoryFilter}
                  label={t('filters.categoryLabel')}
                  onChange={(e) => handleFilterChange('categoryFilter', e.target.value)}
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="all">{t('filters.allCategories')}</MenuItem>
                  {categories.map((cat) => (
                    <MenuItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>{t('filters.brandLabel')}</InputLabel>
                <Select
                  value={filters.brandFilter}
                  label={t('filters.brandLabel')}
                  onChange={(e) => handleFilterChange('brandFilter', e.target.value)}
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="all">{t('filters.allBrands')}</MenuItem>
                  {brands.map((brand) => (
                    <MenuItem key={brand.id} value={brand.id}>
                      {brand.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>{t('filters.conditionLabel')}</InputLabel>
                <Select
                  value={filters.conditionFilter}
                  label={t('filters.conditionLabel')}
                  onChange={(e) => handleFilterChange('conditionFilter', e.target.value)}
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="all">{t('filters.allConditions')}</MenuItem>
                  <MenuItem value="new">{t('conditions.new')}</MenuItem>
                  <MenuItem value="open_box">{t('conditions.open_box')}</MenuItem>
                  <MenuItem value="refurbished">{t('conditions.refurbished')}</MenuItem>
                  <MenuItem value="used">{t('conditions.used')}</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>{t('filters.stockStatusLabel')}</InputLabel>
                <Select
                  value={filters.stockFilter}
                  label={t('filters.stockStatusLabel')}
                  onChange={(e) => handleFilterChange('stockFilter', e.target.value)}
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="all">{t('filters.allStock')}</MenuItem>
                  <MenuItem value="low">{t('filters.lowStock')}</MenuItem>
                  <MenuItem value="out">{t('filters.outOfStock')}</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* Error Alert */}
      {productsError && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {t('errors.failedToLoadProducts')}
        </Alert>
      )}

      {/* Products Grid/List */}
      {filters.viewMode === 'grid' ? (
        <Grid container spacing={3}>
          {isLoading
            ? Array.from({ length: 6 }).map((_, index) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
                  <ProductCard
                    product={{} as Product}
                    onViewDetails={() => {}}
                    loading
                  />
                </Grid>
              ))
            : products.length === 0
            ? (
              <Grid item xs={12}>
                <Paper
                  sx={{
                    p: 6,
                    textAlign: 'center',
                    borderRadius: 3,
                    border: 1,
                    borderColor: 'divider',
                  }}
                >
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                    <LocalOffer sx={{ fontSize: 80, color: 'text.disabled' }} />
                    <Typography variant="h6" color="text.secondary">
                      {t('messages.noProductsFound')}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 400 }}>
                      {hasActiveFilters
                        ? t('messages.adjustFilters')
                        : t('messages.getStartedAddProduct')}
                    </Typography>
                    {!hasActiveFilters && (
                      <Button variant="contained" startIcon={<Add />} onClick={handleAddNew} sx={{ borderRadius: 2 }}>
                        {t('actions.addProduct')}
                      </Button>
                    )}
                  </Box>
                </Paper>
              </Grid>
            )
            : products.map((product) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
                  <ProductCard
                    product={product}
                    onViewDetails={handleViewDetails}
                    onEdit={handleEdit}
                  />
                </Grid>
              ))}
        </Grid>
      ) : (
        // List View
        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          {/* List Header */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr',
              p: 2,
              bgcolor: 'grey.50',
              borderBottom: 1,
              borderColor: 'divider',
              fontWeight: 600,
            }}
          >
            <Typography variant="subtitle2">{t('listView.product')}</Typography>
            <Typography variant="subtitle2">{t('listView.category')}</Typography>
            <Typography variant="subtitle2">{t('listView.brand')}</Typography>
            <Typography variant="subtitle2" align="right">{t('listView.price')}</Typography>
            <Typography variant="subtitle2">{t('listView.stock')}</Typography>
            <Typography variant="subtitle2" align="right">{t('listView.actions')}</Typography>
          </Box>

          {isLoading
            ? Array.from({ length: 5 }).map((_, index) => (
                <Box key={index} sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
                  <Skeleton />
                </Box>
              ))
            : products.map((product) => (
                <Box
                  key={product.id}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr',
                    p: 2,
                    borderBottom: 1,
                    borderColor: 'divider',
                    alignItems: 'center',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    {product.images?.[0]?.url ? (
                      <img
                        src={product.images[0].url}
                        alt={product.name}
                        style={{
                          width: 60,
                          height: 60,
                          objectFit: 'cover',
                          borderRadius: 8,
                        }}
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <Box
                        sx={{
                          width: 60,
                          height: 60,
                          borderRadius: 8,
                          bgcolor: 'grey.100',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Category color="disabled" />
                      </Box>
                    )}
                    <Box>
                      <Typography variant="body1" fontWeight="600">
                        {product.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {t('fields.sku')}: {product.sku}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant="body2">
                    {product.category?.name || '—'}
                  </Typography>
                  <Typography variant="body2">
                    {product.brand?.name || '—'}
                  </Typography>
                  <Typography variant="body1" fontWeight="600" align="right">
                    ${Number(product.sellingPrice).toFixed(2)}
                  </Typography>
                  <Chip
                    size="small"
                    label={product.inventory?.totalQuantity === 0 ? t('inventory.outOfStockLabel') : t('inventory.inStockLabel', { count: product.inventory?.totalQuantity })}
                    color={product.inventory?.totalQuantity === 0 ? 'error' : 'success'}
                    sx={{ width: 'fit-content' }}
                  />
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                    <Tooltip title={t('actions.viewDetails')}>
                      <IconButton size="small" onClick={() => handleViewDetails(product.id)}>
                        <ViewModule />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={t('actions.editProduct')}>
                      <IconButton size="small" onClick={() => handleEdit(product)}>
                        <Edit />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={t('actions.deleteProduct')}>
                      <IconButton size="small" onClick={() => handleDelete(product.id, product.name)} color="error">
                        <Delete />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
              ))}
        </Paper>
      )}

      {/* Pagination Footer */}
      {!isLoading && products.length > 0 && (
        <Paper
          sx={{
            mt: 3,
            p: 2,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderRadius: 2,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            {t('pagination.showing', { count: products.length, total: productsData?.meta.total ?? 0 })}
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              disabled={!productsData?.meta.hasPreviousPage}
              onClick={() => {
                // Handle pagination
              }}
              sx={{ borderRadius: 2 }}
            >
              {t('pagination.previous')}
            </Button>
            <Button
              size="small"
              disabled={!productsData?.meta.hasNextPage}
              onClick={() => {
                // Handle pagination
              }}
              sx={{ borderRadius: 2 }}
            >
              {t('pagination.next')}
            </Button>
          </Stack>
        </Paper>
      )}

      {/* Add/Edit Dialog */}
      <ProductFormDialog
        open={dialogOpen}
        onClose={handleDialogClose}
        onSubmit={handleDialogSubmit}
        product={editingProduct}
        categories={categories}
        brands={brands}
        loading={createMutation.isPending || updateMutation.isPending}
      />

      {/* Product Detail Dialog */}
      <ProductDetailDialog
        productId={selectedProductId}
        open={detailDialogOpen}
        onClose={() => {
          setDetailDialogOpen(false);
          setSelectedProductId(null);
        }}
      />

      {/* Snackbar Notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          sx={{ width: '100%', borderRadius: 2 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
