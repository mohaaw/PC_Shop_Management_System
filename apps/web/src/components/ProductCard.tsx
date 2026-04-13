import { useState } from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Box,
  Typography,
  Button,
  Chip,
  Rating,
  Stack,
  IconButton,
  Tooltip,
  Skeleton,
} from '@mui/material';
import {
  Memory,
  Storage,
  Computer,
  Tv,
  CheckCircle,
  Warning,
  Error as ErrorIcon,
  Favorite,
  Compare,
  Visibility,
} from '@mui/icons-material';
import { Product } from '../services/productService';
import { useAppTranslation } from '../contexts/LocaleContext';

// ============================================================================
// TYPES
// ============================================================================

interface ProductCardProps {
  product: Product;
  onViewDetails: (productId: string) => void;
  onEdit?: (product: Product) => void;
  loading?: boolean;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function formatCurrency(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(num || 0);
}

function getStockStatus(product: Product, t: (key: string) => string) {
  const totalQty = product.inventory?.totalQuantity ?? 0;
  const minStock = product.minStockLevel ?? 0;

  if (totalQty === 0) {
    return {
      label: t('inventory.outOfStock'),
      color: 'error' as const,
      icon: <ErrorIcon />,
    };
  }

  if (totalQty <= minStock) {
    return {
      label: `${t('inventory.lowStock')} (${totalQty})`,
      color: 'warning' as const,
      icon: <Warning />,
    };
  }

  return {
    label: `${t('inventory.inStock')} (${totalQty})`,
    color: 'success' as const,
    icon: <CheckCircle />,
  };
}

function getConditionConfig(condition: string, t: (key: string) => string) {
  const config: Record<string, { label: string; color: 'default' | 'success' | 'info' | 'warning' }> = {
    new: { label: t('conditions.new'), color: 'success' },
    open_box: { label: t('conditions.openBox'), color: 'info' },
    refurbished: { label: t('conditions.refurbished'), color: 'warning' },
    used: { label: t('conditions.used'), color: 'default' },
  };
  return config[condition] || { label: condition, color: 'default' as const };
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function ProductCard({
  product,
  onViewDetails,
  onEdit,
  loading = false,
}: ProductCardProps) {
  const { t } = useAppTranslation('products');
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const stockStatus = getStockStatus(product, t);
  const conditionConfig = getConditionConfig(product.condition, t);

  // Extract quick specs from basic specs or use defaults
  const totalRam = product.specifications?.find((s) => s.key === 'RAM')?.value || t('card.na');
  const totalStorage = product.specifications?.find((s) => s.key === 'Storage')?.value || t('card.na');
  const cpu = product.specifications?.find((s) => s.key === 'CPU')?.value || t('card.na');
  const display = product.specifications?.find((s) => s.key === 'Display')?.value || t('card.na');

  // Get primary image
  const primaryImage = product.images?.[0]?.url;

  if (loading) {
    return (
      <Card
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 3,
          overflow: 'hidden',
        }}
      >
        <Skeleton variant="rectangular" height={200} />
        <CardContent sx={{ flexGrow: 1 }}>
          <Skeleton variant="text" width="80%" sx={{ mb: 1 }} />
          <Skeleton variant="text" width="60%" />
          <Skeleton variant="text" width="40%" sx={{ mt: 2 }} />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 3,
        overflow: 'hidden',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: isHovered ? 'translateY(-4px)' : 'translateY(0)',
        boxShadow: isHovered
          ? '0 20px 40px rgba(0,0,0,0.12)'
          : '0 4px 6px rgba(0,0,0,0.07)',
        border: 1,
        borderColor: isHovered ? 'primary.light' : 'divider',
        '&:hover .product-image': {
          transform: 'scale(1.05)',
        },
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image */}
      <Box
        sx={{
          position: 'relative',
          height: 220,
          overflow: 'hidden',
          bgcolor: 'grey.50',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        {/* Badges */}
        <Stack
          direction="row"
          spacing={1}
          sx={{
            position: 'absolute',
            top: 12,
            left: 12,
            zIndex: 1,
          }}
        >
          <Chip
            size="small"
            label={conditionConfig.label}
            color={conditionConfig.color}
            sx={{ fontWeight: 600, boxShadow: 1 }}
          />
          {product.isActive === false && (
            <Chip
              size="small"
              label={t('card.inactive')}
              color="default"
              sx={{ fontWeight: 600, boxShadow: 1 }}
            />
          )}
        </Stack>

        {/* Action Buttons */}
        <Stack
          direction="column"
          spacing={1}
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            zIndex: 1,
            opacity: isHovered ? 1 : 0,
            transition: 'opacity 0.2s ease',
          }}
        >
          <Tooltip title={t('card.viewDetails')}>
            <IconButton
              size="small"
              onClick={() => onViewDetails(product.id)}
              sx={{ bgcolor: 'background.paper', boxShadow: 2 }}
            >
              <Visibility fontSize="small" />
            </IconButton>
          </Tooltip>
          {onEdit && (
            <Tooltip title={t('card.editProduct')}>
              <IconButton
                size="small"
                onClick={() => onEdit(product)}
                sx={{ bgcolor: 'background.paper', boxShadow: 2 }}
              >
                <Memory fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title={t('card.addToFavorites')}>
            <IconButton
              size="small"
              sx={{ bgcolor: 'background.paper', boxShadow: 2 }}
            >
              <Favorite fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title={t('card.compare')}>
            <IconButton
              size="small"
              sx={{ bgcolor: 'background.paper', boxShadow: 2 }}
            >
              <Compare fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>

        {/* Product Image */}
        <Box
          className="product-image"
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'transform 0.3s ease',
          }}
        >
          {!imageError && primaryImage ? (
            <img
              src={primaryImage}
              alt={product.name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                padding: 16,
              }}
              onError={() => setImageError(true)}
            />
          ) : (
            <Computer sx={{ fontSize: 80, color: 'text.disabled' }} />
          )}
        </Box>
      </Box>

      {/* Card Content */}
      <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
        {/* Brand & Name */}
        <Typography
          variant="overline"
          color="text.secondary"
          sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}
        >
          {product.brand?.name || t('card.generic')}
        </Typography>
        <Typography
          variant="h6"
          fontWeight="700"
          sx={{
            mb: 1,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            lineHeight: 1.3,
          }}
        >
          {product.name}
        </Typography>

        {/* SKU */}
        <Typography variant="caption" color="text.secondary" sx={{ mb: 1.5, display: 'block' }}>
          {t('card.sku')}: {product.sku}
        </Typography>

        {/* Rating */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Rating value={4.8} precision={0.1} readOnly size="small" />
          <Typography variant="caption" color="text.secondary">
            (4.8)
          </Typography>
        </Box>

        {/* Quick Specs */}
        <Box sx={{ mb: 2 }}>
          <GridQuickSpecs
            totalRam={totalRam}
            totalStorage={totalStorage}
            cpu={cpu}
            display={display}
          />
        </Box>

        {/* Stock Status */}
        <Box sx={{ mb: 2 }}>
          <Chip
            size="small"
            label={stockStatus.label}
            color={stockStatus.color}
            icon={stockStatus.icon}
            sx={{ fontWeight: 600 }}
          />
        </Box>

        {/* Price */}
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 1 }}>
          <Typography variant="h5" fontWeight="800" color="primary.main">
            {formatCurrency(product.sellingPrice)}
          </Typography>
          {product.costPrice && product.costPrice < product.sellingPrice && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ textDecoration: 'line-through' }}
            >
              {formatCurrency(product.costPrice * 1.2)}
            </Typography>
          )}
        </Box>

        {/* Margin Info */}
        {product.costPrice && (
          <Typography variant="caption" color="text.secondary">
            Margin: {formatCurrency(product.sellingPrice - product.costPrice)} (
            {(((product.sellingPrice - product.costPrice) / product.sellingPrice) * 100).toFixed(0)}%)
          </Typography>
        )}
      </CardContent>

      {/* Card Actions */}
      <CardActions sx={{ p: 2.5, pt: 0, gap: 1 }}>
        <Button
          variant="contained"
          fullWidth
          size="large"
          onClick={() => onViewDetails(product.id)}
          startIcon={<Visibility />}
          sx={{
            borderRadius: 2,
            fontWeight: 600,
            py: 1.5,
          }}
        >
          View Detailed Specs
        </Button>
      </CardActions>
    </Card>
  );
}

// ============================================================================
// QUICK SPECS GRID COMPONENT
// ============================================================================

function GridQuickSpecs({
  totalRam,
  totalStorage,
  cpu,
  display,
}: {
  totalRam: string;
  totalStorage: string;
  cpu: string;
  display: string;
}) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.5 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          p: 1,
          borderRadius: 1.5,
          bgcolor: 'success.50',
        }}
      >
        <Memory fontSize="small" sx={{ color: 'success.main' }} />
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
            RAM
          </Typography>
          <Typography variant="body2" fontWeight="600" color="success.main" noWrap>
            {totalRam}
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          p: 1,
          borderRadius: 1.5,
          bgcolor: 'info.50',
        }}
      >
        <Storage fontSize="small" sx={{ color: 'info.main' }} />
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
            Storage
          </Typography>
          <Typography variant="body2" fontWeight="600" color="info.main" noWrap>
            {totalStorage}
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          p: 1,
          borderRadius: 1.5,
          bgcolor: 'primary.50',
        }}
      >
        <Computer fontSize="small" sx={{ color: 'primary.main' }} />
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
            CPU
          </Typography>
          <Typography variant="body2" fontWeight="600" color="primary.main" noWrap>
            {cpu}
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          p: 1,
          borderRadius: 1.5,
          bgcolor: 'warning.50',
        }}
      >
        <Tv fontSize="small" sx={{ color: 'warning.main' }} />
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
            Display
          </Typography>
          <Typography variant="body2" fontWeight="600" color="warning.main" noWrap>
            {display}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
