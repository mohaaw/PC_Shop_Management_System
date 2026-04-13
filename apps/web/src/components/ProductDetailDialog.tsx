import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Box,
  Typography,
  Grid,
  Paper,
  Chip,
  Rating,
  Divider,
  Tabs,
  Tab,
  Button,
  Alert,
  Skeleton,
  Badge,
  LinearProgress,
} from '@mui/material';
import {
  Close,
  Memory,
  Storage,
  Computer,
  Tv,
  VideogameAsset,
  Wifi,
  BatteryStd,
  Usb,
  CheckCircle,
  ExpandMore,
  ExpandLess,
  Settings,
  Speed,
  Timer,
  Power,
  Thunderstorm,
  SdCard,
  Headphones,
  Cable,
  NetworkCheck,
  BlurOn,
  TouchApp,
  BrightnessHigh,
  Colorize,
  Upgrade,
  Add,
  Remove,
} from '@mui/icons-material';
import { TransitionProps } from '@mui/material/transitions';
import Zoom from '@mui/material/Zoom';
import productService, {
  DetailedProductSpecs,
  RamSlot,
  StorageSlot,
} from '../services/productService';

// ============================================================================
// TYPES
// ============================================================================

interface ProductDetailDialogProps {
  productId: string | null;
  open: boolean;
  onClose: () => void;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

// ============================================================================
// TRANSITION COMPONENT
// ============================================================================

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement;
  },
  ref: React.Ref<unknown>
) {
  return <Zoom ref={ref} {...props} />;
});

// ============================================================================
// HELPER COMPONENTS
// ============================================================================

/**
 * Professional spec card with icon and color coding
 */
function SpecCard({
  title,
  icon,
  color,
  children,
  expanded = true,
}: {
  title: string;
  icon: React.ReactNode;
  color: string;
  children: React.ReactNode;
  expanded?: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(expanded);

  return (
    <Paper
      elevation={0}
      sx={{
        border: 1,
        borderColor: 'divider',
        borderRadius: 2,
        overflow: 'hidden',
        mb: 2,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 2,
          bgcolor: `${color}.50`,
          cursor: 'pointer',
          '&:hover': { bgcolor: `${color}.100` },
        }}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              color: `${color}.main`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
          <Typography variant="subtitle1" fontWeight="600" color={`${color}.main`}>
            {title}
          </Typography>
        </Box>
        <IconButton size="small" sx={{ color: `${color}.main` }}>
          {isExpanded ? <ExpandLess /> : <ExpandMore />}
        </IconButton>
      </Box>

      {isExpanded && (
        <Box sx={{ p: 2.5, pt: 2 }}>
          {children}
        </Box>
      )}
    </Paper>
  );
}

/**
 * Visual RAM slot representation
 */
function RamSlotVisual({ slot }: { slot: RamSlot | null }) {
  const isEmpty = !slot || !slot.isInstalled;

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        borderRadius: 2,
        border: 2,
        borderColor: isEmpty ? 'grey.300' : 'success.main',
        bgcolor: isEmpty ? 'grey.50' : 'success.50',
        transition: 'all 0.2s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: isEmpty ? 2 : 4,
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: isEmpty ? 'grey.200' : 'success.main',
            color: isEmpty ? 'grey.500' : 'white',
          }}
        >
          <Memory fontSize="small" />
        </Box>
        <Box>
          <Typography variant="subtitle2" fontWeight="600" color="text.primary">
            {slot ? `Slot ${slot.slotNumber}` : 'Empty Slot'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {isEmpty ? 'Available for upgrade' : 'Installed'}
          </Typography>
        </Box>
        <Box sx={{ ml: 'auto' }}>
          {isEmpty ? (
            <Chip
              size="small"
              label="Empty"
              color="default"
              variant="outlined"
              icon={<Remove />}
            />
          ) : (
            <Chip
              size="small"
              label={`${slot?.capacity}GB`}
              color="success"
              icon={<CheckCircle />}
            />
          )}
        </Box>
      </Box>

      {!isEmpty && slot && (
        <>
          <Divider sx={{ mb: 1.5 }} />
          <Grid container spacing={1.5}>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">
                Type
              </Typography>
              <Typography variant="body2" fontWeight="500">
                {slot.type}
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">
                Speed
              </Typography>
              <Typography variant="body2" fontWeight="500">
                {slot.speed ? `${slot.speed} MHz` : 'N/A'}
              </Typography>
            </Grid>
            {slot.brand && (
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">
                  Brand
                </Typography>
                <Typography variant="body2" fontWeight="500">
                  {slot.brand}
                </Typography>
              </Grid>
            )}
            {slot.model && (
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">
                  Model
                </Typography>
                <Typography variant="body2" fontWeight="500">
                  {slot.model}
                </Typography>
              </Grid>
            )}
          </Grid>
        </>
      )}

      {isEmpty && (
        <Box sx={{ mt: 1.5 }}>
          <Button
            size="small"
            startIcon={<Upgrade />}
            fullWidth
            variant="outlined"
            sx={{ borderRadius: 1 }}
          >
            Add RAM
          </Button>
        </Box>
      )}
    </Paper>
  );
}

/**
 * Visual storage slot representation
 */
function StorageSlotVisual({ slot }: { slot: StorageSlot | null }) {
  const isEmpty = !slot || !slot.isInstalled;

  const getStorageIcon = (type?: string) => {
    if (type?.includes('NVMe') || type?.includes('M.2')) {
      return <Storage />;
    } else if (type?.includes('SATA')) {
      return <Settings />;
    }
    return <Storage />;
  };

  const formatCapacity = (gb: number) => {
    if (gb >= 1000) {
      return `${(gb / 1000).toFixed(1)}TB`;
    }
    return `${gb}GB`;
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        borderRadius: 2,
        border: 2,
        borderColor: isEmpty ? 'grey.300' : 'info.main',
        bgcolor: isEmpty ? 'grey.50' : 'info.50',
        transition: 'all 0.2s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: isEmpty ? 2 : 4,
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: isEmpty ? 'grey.200' : 'info.main',
            color: isEmpty ? 'grey.500' : 'white',
          }}
        >
          {getStorageIcon(slot?.type)}
        </Box>
        <Box>
          <Typography variant="subtitle2" fontWeight="600" color="text.primary">
            {slot ? `${slot.type} Slot ${slot.slotNumber}` : 'Empty Slot'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {isEmpty ? 'Available for expansion' : 'Installed'}
          </Typography>
        </Box>
        <Box sx={{ ml: 'auto' }}>
          {isEmpty ? (
            <Chip
              size="small"
              label="Empty"
              color="default"
              variant="outlined"
              icon={<Remove />}
            />
          ) : (
            <Chip
              size="small"
              label={formatCapacity(slot?.capacity || 0)}
              color="info"
              icon={<CheckCircle />}
            />
          )}
        </Box>
      </Box>

      {!isEmpty && slot && (
        <>
          <Divider sx={{ mb: 1.5 }} />
          <Grid container spacing={1.5}>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">
                Interface
              </Typography>
              <Typography variant="body2" fontWeight="500">
                {slot.speed ? `${slot.speed} MB/s` : 'N/A'}
              </Typography>
            </Grid>
            <Grid item xs={6}>
              <Typography variant="caption" color="text.secondary">
                Type
              </Typography>
              <Typography variant="body2" fontWeight="500">
                {slot.interface || slot.type}
              </Typography>
            </Grid>
            {slot.brand && (
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">
                  Brand
                </Typography>
                <Typography variant="body2" fontWeight="500">
                  {slot.brand}
                </Typography>
              </Grid>
            )}
            {slot.model && (
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">
                  Model
                </Typography>
                <Typography variant="body2" fontWeight="500">
                  {slot.model}
                </Typography>
              </Grid>
            )}
          </Grid>
        </>
      )}

      {isEmpty && (
        <Box sx={{ mt: 1.5 }}>
          <Button
            size="small"
            startIcon={<Upgrade />}
            fullWidth
            variant="outlined"
            sx={{ borderRadius: 1 }}
          >
            Add Storage
          </Button>
        </Box>
      )}
    </Paper>
  );
}

/**
 * Key-value spec row
 */
function SpecRow({
  label,
  value,
  icon,
  highlight = false,
}: {
  label: string;
  value: string | number | boolean | null | undefined;
  icon?: React.ReactNode;
  highlight?: boolean;
}) {
  if (value === null || value === undefined || value === '') return null;

  const formatValue = (v: unknown) => {
    if (typeof v === 'boolean') {
      return v ? 'Yes' : 'No';
    }
    return String(v);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        py: 1,
        px: 1.5,
        borderRadius: 1,
        bgcolor: highlight ? 'primary.50' : 'transparent',
        '&:hover': { bgcolor: 'action.hover' },
      }}
    >
      {icon && (
        <Box sx={{ mr: 1.5, mt: 0.25, color: 'text.secondary' }}>{icon}</Box>
      )}
      <Box sx={{ flex: 1 }}>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        <Typography
          variant="body1"
          fontWeight={highlight ? 600 : 400}
          color={highlight ? 'primary.main' : 'text.primary'}
        >
          {formatValue(value)}
        </Typography>
      </Box>
    </Box>
  );
}

/**
 * Rating stars component
 */
function ProductRating({ rating = 4.8, count = 127 }: { rating?: number; count?: number }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Rating value={rating} precision={0.1} readOnly size="small" />
      <Typography variant="body2" color="text.secondary">
        {rating.toFixed(1)}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        ({count} reviews)
      </Typography>
    </Box>
  );
}

// ============================================================================
// TAB PANEL COMPONENT
// ============================================================================

function TabPanel({ children, value, index }: TabPanelProps) {
  return (
    <Box
      role="tabpanel"
      hidden={value !== index}
      id={`product-detail-tabpanel-${index}`}
      aria-labelledby={`product-detail-tab-${index}`}
      sx={{ mt: 2 }}
    >
      {value === index && <Box sx={{ py: 1 }}>{children}</Box>}
    </Box>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function ProductDetailDialog({
  productId,
  open,
  onClose,
}: ProductDetailDialogProps) {
  const [specs, setSpecs] = useState<DetailedProductSpecs | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [imageError, setImageError] = useState(false);

  // Load detailed specs when dialog opens
  useEffect(() => {
    if (open && productId) {
      loadSpecs();
    }
  }, [open, productId]);

  const loadSpecs = async () => {
    if (!productId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await productService.getDetailedSpecs(productId);
      setSpecs(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load specifications');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSpecs(null);
    setError(null);
    setImageError(false);
    setActiveTab(0);
    onClose();
  };

  // Calculate slot info
  const ramSlots = specs?.ramSlots || [];
  const storageSlots = specs?.storageSlots || [];
  const totalRamSlots = Math.max(ramSlots.length, 2); // Assume at least 2 slots
  const totalStorageSlots = Math.max(storageSlots.length, 3); // Assume at least 3 slots

  const filledRamSlots = ramSlots.filter((s) => s.isInstalled).length;
  const filledStorageSlots = storageSlots.filter((s) => s.isInstalled).length;

  // Get product image
  const productImage = specs?.basicSpecs.find((s) => s.key.toLowerCase() === 'image')?.value;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      TransitionComponent={Transition}
      maxWidth="lg"
      fullWidth
      scroll="paper"
      PaperProps={{
        sx: {
          borderRadius: 3,
          overflow: 'hidden',
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          p: 3,
          pb: 2,
          bgcolor: 'grey.50',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="h5" fontWeight="700" gutterBottom>
              {specs?.productName || 'Loading...'}
            </Typography>
            {specs && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                <Typography variant="body2" color="text.secondary">
                  SKU: {specs.sku}
                </Typography>
                <ProductRating rating={4.8} count={127} />
              </Box>
            )}
          </Box>
          <IconButton onClick={handleClose} size="large" sx={{ mt: -1, mr: -1 }}>
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        {loading && (
          <Box sx={{ p: 4 }}>
            <Skeleton variant="rectangular" height={200} sx={{ mb: 3, borderRadius: 2 }} />
            <Skeleton variant="text" width="60%" sx={{ mb: 2 }} />
            <Skeleton variant="text" width="40%" />
          </Box>
        )}

        {error && (
          <Box sx={{ p: 3 }}>
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
            <Button variant="contained" onClick={loadSpecs}>
              Retry
            </Button>
          </Box>
        )}

        {specs && !loading && (
          <>
            {/* Quick Specs Banner */}
            <Box
              sx={{
                p: 3,
                bgcolor: 'primary.50',
                borderBottom: 1,
                borderColor: 'divider',
              }}
            >
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Box
                    sx={{
                      aspectRatio: '4/3',
                      borderRadius: 2,
                      overflow: 'hidden',
                      bgcolor: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: 1,
                      borderColor: 'divider',
                    }}
                  >
                    {!imageError && productImage ? (
                      <img
                        src={productImage}
                        alt={specs.productName}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                        }}
                        onError={() => setImageError(true)}
                      />
                    ) : (
                      <Computer sx={{ fontSize: 80, color: 'text.disabled' }} />
                    )}
                  </Box>
                </Grid>

                <Grid item xs={12} md={8}>
                  <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    {/* Price and Stock */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Price
                        </Typography>
                        <Typography variant="h4" fontWeight="700" color="primary.main">
                          ${Number(specs.basicSpecs.find((s) => s.key === 'Price')?.value || 0).toFixed(2)}
                        </Typography>
                      </Box>
                      <Chip
                        label="In Stock"
                        color="success"
                        icon={<CheckCircle />}
                        sx={{ fontWeight: 600 }}
                      />
                    </Box>

                    {/* Quick Specs Grid */}
                    <Grid container spacing={2} sx={{ flex: 1 }}>
                      <Grid item xs={6} sm={4}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Memory fontSize="small" color="action" />
                          <Typography variant="caption" color="text.secondary">
                            RAM
                          </Typography>
                        </Box>
                        <Typography variant="body1" fontWeight="600">
                          {specs.totalRam}GB DDR5
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {filledRamSlots}/{totalRamSlots} slots used
                        </Typography>
                      </Grid>

                      <Grid item xs={6} sm={4}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Storage fontSize="small" color="action" />
                          <Typography variant="caption" color="text.secondary">
                            Storage
                          </Typography>
                        </Box>
                        <Typography variant="body1" fontWeight="600">
                          {specs.totalStorage >= 1000
                            ? `${(specs.totalStorage / 1000).toFixed(1)}TB`
                            : `${specs.totalStorage}GB`}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {filledStorageSlots}/{totalStorageSlots} slots used
                        </Typography>
                      </Grid>

                      <Grid item xs={6} sm={4}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Computer fontSize="small" color="action" />
                          <Typography variant="caption" color="text.secondary">
                            CPU
                          </Typography>
                        </Box>
                        <Typography variant="body1" fontWeight="600" noWrap>
                          {specs.cpu ? `${specs.cpu.brand} ${specs.cpu.model}` : 'N/A'}
                        </Typography>
                      </Grid>

                      <Grid item xs={6} sm={4}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Tv fontSize="small" color="action" />
                          <Typography variant="caption" color="text.secondary">
                            Display
                          </Typography>
                        </Box>
                        <Typography variant="body1" fontWeight="600" noWrap>
                          {specs.display ? `${specs.display.size}" ${specs.display.resolution}` : 'N/A'}
                        </Typography>
                      </Grid>

                      <Grid item xs={6} sm={4}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <VideogameAsset fontSize="small" color="action" />
                          <Typography variant="caption" color="text.secondary">
                            GPU
                          </Typography>
                        </Box>
                        <Typography variant="body1" fontWeight="600" noWrap>
                          {specs.gpu ? `${specs.gpu.brand} ${specs.gpu.model}` : 'Integrated'}
                        </Typography>
                      </Grid>

                      <Grid item xs={6} sm={4}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <BatteryStd fontSize="small" color="action" />
                          <Typography variant="caption" color="text.secondary">
                            Battery
                          </Typography>
                        </Box>
                        <Typography variant="body1" fontWeight="600">
                          {specs.battery ? `${specs.battery.capacity}Wh` : 'N/A'}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Box>
                </Grid>
              </Grid>
            </Box>

            {/* Tabs */}
            <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.default' }}>
              <Tabs
                value={activeTab}
                onChange={(_, newValue) => setActiveTab(newValue)}
                variant="scrollable"
                scrollButtons="auto"
                sx={{
                  '& .MuiTab-root': {
                    textTransform: 'none',
                    fontWeight: 600,
                    minHeight: 56,
                  },
                }}
              >
                <Tab icon={<Settings />} iconPosition="start" label="Overview" />
                <Tab
                  icon={
                    <Badge badgeContent={filledRamSlots} color="success">
                      <Memory />
                    </Badge>
                  }
                  iconPosition="start"
                  label={`RAM (${specs.totalRam}GB)`}
                />
                <Tab
                  icon={
                    <Badge badgeContent={filledStorageSlots} color="info">
                      <Storage />
                    </Badge>
                  }
                  iconPosition="start"
                  label={`Storage (${specs.totalStorage >= 1000 ? `${(specs.totalStorage / 1000).toFixed(1)}TB` : `${specs.totalStorage}GB`})`}
                />
                {specs.cpu && <Tab icon={<Computer />} iconPosition="start" label="Processor" />}
                {specs.display && <Tab icon={<Tv />} iconPosition="start" label="Display" />}
                {specs.gpu && <Tab icon={<VideogameAsset />} iconPosition="start" label="Graphics" />}
                <Tab icon={<Wifi />} iconPosition="start" label="Connectivity" />
                {specs.battery && <Tab icon={<BatteryStd />} iconPosition="start" label="Battery" />}
              </Tabs>
            </Box>

            {/* Tab Content */}
            <Box sx={{ p: 3 }}>
              {/* OVERVIEW TAB */}
              <TabPanel value={activeTab} index={0}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <SpecCard title="Processor" icon={<Computer />} color="primary">
                      {specs.cpu ? (
                        <>
                          <Typography variant="h6" fontWeight="600" gutterBottom>
                            {specs.cpu.brand} {specs.cpu.model}
                          </Typography>
                          <Divider sx={{ my: 1.5 }} />
                          <SpecRow label="Generation" value={specs.cpu.generation} />
                          <SpecRow label="Cores / Threads" value={`${specs.cpu.cores}P + ${specs.cpu.threads}E / ${specs.cpu.threads}T`} />
                          <SpecRow label="Base Clock" value={`${specs.cpu.baseClock} GHz`} icon={<Speed />} />
                          <SpecRow label="Boost Clock" value={`${specs.cpu.boostClock} GHz`} icon={<Thunderstorm />} highlight />
                          <SpecRow label="Cache" value={`${specs.cpu.cache}MB`} icon={<Storage />} />
                          <SpecRow label="TDP" value={`${specs.cpu.tdp}W`} icon={<Power />} />
                          <SpecRow label="Socket" value={specs.cpu.socket} />
                        </>
                      ) : (
                        <Typography color="text.secondary">No CPU details available</Typography>
                      )}
                    </SpecCard>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <SpecCard title="Memory (RAM)" icon={<Memory />} color="success">
                      <Box sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="body2" color="text.secondary">
                            Total Installed
                          </Typography>
                          <Typography variant="h6" fontWeight="700" color="success.main">
                            {specs.totalRam}GB
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={(filledRamSlots / totalRamSlots) * 100}
                          sx={{ height: 8, borderRadius: 1 }}
                        />
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                          {filledRamSlots} of {totalRamSlots} slots populated
                        </Typography>
                      </Box>
                      <Divider sx={{ my: 1.5 }} />
                      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                        <Chip size="small" label="DDR5" />
                        <Chip size="small" label="4800 MHz" />
                        <Chip size="small" label={`Max ${64}GB`} />
                      </Box>
                      <Button size="small" startIcon={<Upgrade />} variant="outlined" fullWidth>
                        Configure RAM Upgrade
                      </Button>
                    </SpecCard>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <SpecCard title="Storage" icon={<Storage />} color="info">
                      <Box sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="body2" color="text.secondary">
                            Total Capacity
                          </Typography>
                          <Typography variant="h6" fontWeight="700" color="info.main">
                            {specs.totalStorage >= 1000
                              ? `${(specs.totalStorage / 1000).toFixed(1)}TB`
                              : `${specs.totalStorage}GB`}
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={(filledStorageSlots / totalStorageSlots) * 100}
                          sx={{ height: 8, borderRadius: 1 }}
                        />
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                          {filledStorageSlots} of {totalStorageSlots} slots populated
                        </Typography>
                      </Box>
                      <Divider sx={{ my: 1.5 }} />
                      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                        <Chip size="small" label="NVMe PCIe 4.0" />
                        <Chip size="small" label="M.2 2280" />
                      </Box>
                      <Button size="small" startIcon={<Upgrade />} variant="outlined" fullWidth>
                        Configure Storage Upgrade
                      </Button>
                    </SpecCard>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <SpecCard title="Display" icon={<Tv />} color="warning">
                      {specs.display ? (
                        <>
                          <Typography variant="h6" fontWeight="600" gutterBottom>
                            {specs.display.size}" {specs.display.type} Display
                          </Typography>
                          <Divider sx={{ my: 1.5 }} />
                          <SpecRow label="Resolution" value={specs.display.resolution} icon={<Tv />} highlight />
                          <SpecRow label="Refresh Rate" value={specs.display.refreshRate ? `${specs.display.refreshRate}Hz` : null} icon={<Timer />} />
                          <SpecRow label="Brightness" value={specs.display.brightness ? `${specs.display.brightness} nits` : null} icon={<BrightnessHigh />} />
                          <SpecRow label="Color Gamut" value={specs.display.colorGamut} icon={<Colorize />} />
                          <SpecRow label="Touch Screen" value={specs.display.touchScreen} icon={<TouchApp />} />
                          <SpecRow label="Anti-Glare" value={true} icon={<BlurOn />} />
                        </>
                      ) : (
                        <Typography color="text.secondary">No display details available</Typography>
                      )}
                    </SpecCard>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <SpecCard title="Graphics" icon={<VideogameAsset />} color="error">
                      {specs.gpu ? (
                        <>
                          <Typography variant="h6" fontWeight="600" gutterBottom>
                            {specs.gpu.brand} {specs.gpu.model}
                          </Typography>
                          <Divider sx={{ my: 1.5 }} />
                          <SpecRow label="VRAM" value={specs.gpu.vram ? `${specs.gpu.vram}GB ${specs.gpu.vramType || ''}` : null} icon={<Memory />} highlight />
                          <SpecRow label="CUDA Cores" value={specs.gpu.cudaCores || null} />
                          <SpecRow label="Base Clock" value={specs.gpu.baseClock ? `${specs.gpu.baseClock} MHz` : null} icon={<Speed />} />
                          <SpecRow label="Boost Clock" value={specs.gpu.boostClock ? `${specs.gpu.boostClock} MHz` : null} icon={<Thunderstorm />} />
                          <SpecRow label="Ray Tracing" value={true} icon={<CheckCircle />} />
                          <SpecRow label="DLSS" value="3.0" icon={<Settings />} />
                        </>
                      ) : (
                        <Typography color="text.secondary">
                          Integrated Graphics ({specs.cpu?.brand} Iris Xe)
                        </Typography>
                      )}
                    </SpecCard>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <SpecCard title="Connectivity" icon={<Wifi />} color="secondary">
                      {specs.connectivity ? (
                        <>
                          <SpecRow label="Wi-Fi" value={specs.connectivity.wifi} icon={<NetworkCheck />} highlight />
                          <SpecRow label="Bluetooth" value={specs.connectivity.bluetooth} icon={<Wifi />} />
                          <SpecRow label="Thunderbolt" value={`${specs.connectivity.thunderbolt} ports`} icon={<Cable />} />
                          <SpecRow label="USB Ports" value={specs.connectivity.usbPorts} icon={<Usb />} />
                          <SpecRow label="HDMI" value={specs.connectivity.hdmiPorts ? `${specs.connectivity.hdmiPorts} ports` : 'None'} icon={<Cable />} />
                          <SpecRow label="SD Card Reader" value={specs.connectivity.sdCardSlot} icon={<SdCard />} />
                          <SpecRow label="Audio Jack" value={specs.connectivity.audioJack} icon={<Headphones />} />
                          <SpecRow label="Ethernet" value={specs.connectivity.ethernet || 'Via USB-C'} icon={<Cable />} />
                        </>
                      ) : (
                        <Typography color="text.secondary">No connectivity details available</Typography>
                      )}
                    </SpecCard>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <SpecCard title="Battery & Power" icon={<BatteryStd />} color="success">
                      {specs.battery ? (
                        <>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <BatteryStd sx={{ fontSize: 32, color: 'success.main' }} />
                            <Box>
                              <Typography variant="h6" fontWeight="700" color="success.main">
                                {specs.battery.capacity}Wh
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {specs.battery.cells}-cell Lithium-Ion
                              </Typography>
                            </Box>
                          </Box>
                          <Divider sx={{ my: 1.5 }} />
                          <SpecRow label="Fast Charging" value={specs.battery.fastCharging} icon={<Power />} highlight />
                          <SpecRow label="Charging Power" value={`${specs.battery.chargingWatts}W`} icon={<Thunderstorm />} />
                          <SpecRow label="Removable" value={specs.battery.removable} />
                          <SpecRow label="Voltage" value={`${specs.battery.voltage}V`} icon={<Power />} />
                        </>
                      ) : (
                        <Typography color="text.secondary">No battery details available</Typography>
                      )}
                    </SpecCard>
                  </Grid>
                </Grid>
              </TabPanel>

              {/* RAM TAB */}
              <TabPanel value={activeTab} index={1}>
                <Box sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" fontWeight="600">
                        RAM Configuration
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {specs.totalRam}GB total across {filledRamSlots} populated slot(s)
                      </Typography>
                    </Box>
                    <Button variant="contained" startIcon={<Add />}>
                      Add RAM Module
                    </Button>
                  </Box>

                  <Grid container spacing={2}>
                    {Array.from({ length: totalRamSlots }).map((_, index) => {
                      const slot = ramSlots.find((s) => s.slotNumber === index + 1);
                      return (
                        <Grid item xs={12} sm={6} md={3} key={index}>
                          <RamSlotVisual slot={slot || null} />
                        </Grid>
                      );
                    })}
                  </Grid>
                </Box>

                <Paper elevation={0} sx={{ p: 2.5, bgcolor: 'success.50', borderRadius: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                    <Upgrade sx={{ color: 'success.main' }} />
                    <Box>
                      <Typography variant="subtitle2" fontWeight="600" color="success.main">
                        Upgrade Potential
                      </Typography>
                      <Typography variant="body2" color="success.dark">
                        {totalRamSlots - filledRamSlots} slot(s) available. Upgrade to {(specs.totalRam + 16)}GB by adding a 16GB DDR5 module.
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              </TabPanel>

              {/* STORAGE TAB */}
              <TabPanel value={activeTab} index={2}>
                <Box sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" fontWeight="600">
                        Storage Configuration
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {specs.totalStorage >= 1000
                          ? `${(specs.totalStorage / 1000).toFixed(1)}TB`
                          : `${specs.totalStorage}GB`} total across {filledStorageSlots} populated slot(s)
                      </Typography>
                    </Box>
                    <Button variant="contained" startIcon={<Add />}>
                      Add Storage
                    </Button>
                  </Box>

                  <Grid container spacing={2}>
                    {Array.from({ length: totalStorageSlots }).map((_, index) => {
                      const slot = storageSlots.find((s) => s.slotNumber === index + 1);
                      return (
                        <Grid item xs={12} sm={6} md={4} key={index}>
                          <StorageSlotVisual slot={slot || null} />
                        </Grid>
                      );
                    })}
                  </Grid>
                </Box>

                <Paper elevation={0} sx={{ p: 2.5, bgcolor: 'info.50', borderRadius: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                    <Upgrade sx={{ color: 'info.main' }} />
                    <Box>
                      <Typography variant="subtitle2" fontWeight="600" color="info.main">
                        Expansion Options
                      </Typography>
                      <Typography variant="body2" color="info.dark">
                        {totalStorageSlots - filledStorageSlots} slot(s) available. Add up to 2TB more NVMe storage.
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              </TabPanel>

              {/* CPU TAB */}
              <TabPanel value={activeTab} index={3}>
                <SpecCard title="Processor Details" icon={<Computer />} color="primary" expanded>
                  {specs.cpu ? (
                    <Grid container spacing={3}>
                      <Grid item xs={12} md={6}>
                        <Typography variant="h5" fontWeight="700" gutterBottom>
                          {specs.cpu.brand} {specs.cpu.model}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" paragraph>
                          {specs.cpu.generation} Generation Processor
                        </Typography>
                        <Divider sx={{ my: 2 }} />
                        <SpecRow label="Performance Cores" value={specs.cpu.cores || 0} icon={<Settings />} highlight />
                        <SpecRow label="Efficiency Cores" value={(specs.cpu.threads || 0) - (specs.cpu.cores || 0)} />
                        <SpecRow label="Total Threads" value={specs.cpu.threads || 0} />
                        <SpecRow label="Base Frequency" value={specs.cpu.baseClock ? `${specs.cpu.baseClock} GHz` : null} icon={<Speed />} />
                        <SpecRow label="Max Turbo Frequency" value={specs.cpu.boostClock ? `${specs.cpu.boostClock} GHz` : null} icon={<Thunderstorm />} highlight />
                        <SpecRow label="Cache" value={specs.cpu.cache ? `${specs.cpu.cache}MB Intel® Smart Cache` : null} icon={<Storage />} />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Paper elevation={0} sx={{ p: 2.5, bgcolor: 'grey.50', borderRadius: 2 }}>
                          <Typography variant="subtitle2" fontWeight="600" gutterBottom>
                            Additional Specifications
                          </Typography>
                          <Divider sx={{ my: 1.5 }} />
                          <SpecRow label="TDP" value={specs.cpu.tdp ? `${specs.cpu.tdp}W` : null} icon={<Power />} />
                          <SpecRow label="Socket" value={specs.cpu.socket} />
                          <SpecRow label="Integrated Graphics" value={`${specs.cpu.brand} Iris® Xe`} icon={<VideogameAsset />} />
                        </Paper>
                      </Grid>
                    </Grid>
                  ) : (
                    <Typography color="text.secondary">No CPU details available</Typography>
                  )}
                </SpecCard>
              </TabPanel>

              {/* DISPLAY TAB */}
              <TabPanel value={activeTab} index={4}>
                <SpecCard title="Display Specifications" icon={<Tv />} color="warning" expanded>
                  {specs.display ? (
                    <Grid container spacing={3}>
                      <Grid item xs={12} md={6}>
                        <Typography variant="h5" fontWeight="700" gutterBottom>
                          {specs.display.size}" {specs.display.type} Display
                        </Typography>
                        <Divider sx={{ my: 2 }} />
                        <SpecRow label="Resolution" value={specs.display.resolution} icon={<Tv />} highlight />
                        <SpecRow label="Panel Type" value={specs.display.type} />
                        <SpecRow label="Refresh Rate" value={specs.display.refreshRate ? `${specs.display.refreshRate}Hz` : null} icon={<Timer />} />
                        <SpecRow label="Brightness" value={specs.display.brightness ? `${specs.display.brightness} nits` : null} icon={<BrightnessHigh />} />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Paper elevation={0} sx={{ p: 2.5, bgcolor: 'grey.50', borderRadius: 2 }}>
                          <Typography variant="subtitle2" fontWeight="600" gutterBottom>
                            Display Features
                          </Typography>
                          <Divider sx={{ my: 1.5 }} />
                          <SpecRow label="Color Gamut" value={specs.display.colorGamut} icon={<Colorize />} />
                          <SpecRow label="Touch Screen" value={specs.display.touchScreen} icon={<TouchApp />} />
                          <SpecRow label="Anti-Glare Coating" value={true} icon={<BlurOn />} />
                        </Paper>
                      </Grid>
                    </Grid>
                  ) : (
                    <Typography color="text.secondary">No display details available</Typography>
                  )}
                </SpecCard>
              </TabPanel>

              {/* GPU TAB */}
              <TabPanel value={activeTab} index={5}>
                <SpecCard title="Graphics Specifications" icon={<VideogameAsset />} color="error" expanded>
                  {specs.gpu ? (
                    <Grid container spacing={3}>
                      <Grid item xs={12} md={6}>
                        <Typography variant="h5" fontWeight="700" gutterBottom>
                          {specs.gpu.brand} GeForce {specs.gpu.model}
                        </Typography>
                        <Divider sx={{ my: 2 }} />
                        <SpecRow label="VRAM" value={specs.gpu.vram ? `${specs.gpu.vram}GB ${specs.gpu.vramType || ''}` : null} icon={<Memory />} highlight />
                        <SpecRow label="CUDA Cores" value={specs.gpu.cudaCores || null} />
                        <SpecRow label="Base Clock" value={specs.gpu.baseClock ? `${specs.gpu.baseClock} MHz` : null} icon={<Speed />} />
                        <SpecRow label="Boost Clock" value={specs.gpu.boostClock ? `${specs.gpu.boostClock} MHz` : null} icon={<Thunderstorm />} />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Paper elevation={0} sx={{ p: 2.5, bgcolor: 'grey.50', borderRadius: 2 }}>
                          <Typography variant="subtitle2" fontWeight="600" gutterBottom>
                            Features
                          </Typography>
                          <Divider sx={{ my: 1.5 }} />
                          <SpecRow label="Ray Tracing" value={true} icon={<CheckCircle />} />
                          <SpecRow label="DLSS" value="3.0" icon={<Settings />} />
                          <SpecRow label="TDP" value={`${specs.gpu.tdp}W`} icon={<Power />} />
                        </Paper>
                      </Grid>
                    </Grid>
                  ) : (
                    <Typography color="text.secondary">
                      Integrated Graphics - {specs.cpu?.brand} Iris® Xe Graphics
                    </Typography>
                  )}
                </SpecCard>
              </TabPanel>

              {/* CONNECTIVITY TAB */}
              <TabPanel value={activeTab} index={6}>
                <SpecCard title="Connectivity & Ports" icon={<Wifi />} color="secondary" expanded>
                  {specs.connectivity ? (
                    <Grid container spacing={3}>
                      <Grid item xs={12} md={6}>
                        <Typography variant="subtitle1" fontWeight="600" gutterBottom>
                          Wireless
                        </Typography>
                        <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2, mb: 2 }}>
                          <SpecRow label="Wi-Fi" value={specs.connectivity.wifi} icon={<NetworkCheck />} highlight />
                          <SpecRow label="Bluetooth" value={specs.connectivity.bluetooth} icon={<Wifi />} />
                        </Paper>

                        <Typography variant="subtitle1" fontWeight="600" gutterBottom>
                          Ports & Connectors
                        </Typography>
                        <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                          <SpecRow label="Thunderbolt™ 4" value={specs.connectivity.thunderbolt ? `${specs.connectivity.thunderbolt} port(s)` : null} icon={<Cable />} />
                          <SpecRow label="USB-A 3.2" value={specs.connectivity.usbPorts} icon={<Usb />} />
                          <SpecRow label="HDMI 2.1" value={specs.connectivity.hdmiPorts ? `${specs.connectivity.hdmiPorts} port(s)` : 'Not available'} icon={<Cable />} />
                          <SpecRow label="SD Card Reader" value={specs.connectivity.sdCardSlot ? 'UHS-II' : 'Not available'} icon={<SdCard />} />
                          <SpecRow label="Audio Jack" value={specs.connectivity.audioJack ? '3.5mm Combo' : 'Not available'} icon={<Headphones />} />
                          <SpecRow label="Ethernet" value={specs.connectivity.ethernet || 'Via USB-C'} icon={<Cable />} />
                        </Paper>
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Typography variant="subtitle1" fontWeight="600" gutterBottom>
                          External Display Support
                        </Typography>
                        <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                          <Typography variant="body2" color="text.secondary" paragraph>
                            Supports up to 4 external displays via Thunderbolt™ 4 and HDMI 2.1
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                            <Chip size="small" label="4K @ 60Hz" />
                            <Chip size="small" label="8K @ 30Hz" />
                            <Chip size="small" label="Multi-monitor" />
                          </Box>
                        </Paper>
                      </Grid>
                    </Grid>
                  ) : (
                    <Typography color="text.secondary">No connectivity details available</Typography>
                  )}
                </SpecCard>
              </TabPanel>

              {/* BATTERY TAB */}
              <TabPanel value={activeTab} index={7}>
                <SpecCard title="Battery & Power" icon={<BatteryStd />} color="success" expanded>
                  {specs.battery ? (
                    <Grid container spacing={3}>
                      <Grid item xs={12} md={6}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                          <Box
                            sx={{
                              width: 64,
                              height: 64,
                              borderRadius: 2,
                              bgcolor: 'success.main',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                            }}
                          >
                            <BatteryStd sx={{ fontSize: 36 }} />
                          </Box>
                          <Box>
                            <Typography variant="h4" fontWeight="700" color="success.main">
                              {specs.battery.capacity}Wh
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {specs.battery.cells}-cell Lithium-Ion
                            </Typography>
                          </Box>
                        </Box>
                        <Divider sx={{ my: 2 }} />
                        <SpecRow label="Fast Charging" value={specs.battery.fastCharging ? 'Supported' : 'Not supported'} icon={<Power />} highlight />
                        <SpecRow label="Charging Power" value={specs.battery.chargingWatts ? `${specs.battery.chargingWatts}W` : null} icon={<Thunderstorm />} />
                        <SpecRow label="Voltage" value={specs.battery.voltage ? `${specs.battery.voltage}V` : null} icon={<Power />} />
                        <SpecRow label="Removable" value={specs.battery.removable} />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Paper elevation={0} sx={{ p: 2.5, bgcolor: 'success.50', borderRadius: 2 }}>
                          <Typography variant="subtitle2" fontWeight="600" color="success.main" gutterBottom>
                            Battery Life Estimate
                          </Typography>
                          <Typography variant="h3" fontWeight="700" color="success.main" sx={{ mb: 1 }}>
                            Up to 8 hours
                          </Typography>
                          <Typography variant="body2" color="success.dark">
                            Based on typical usage. Actual battery life varies with settings, usage, and other factors.
                          </Typography>
                        </Paper>
                      </Grid>
                    </Grid>
                  ) : (
                    <Typography color="text.secondary">No battery details available</Typography>
                  )}
                </SpecCard>
              </TabPanel>
            </Box>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
