import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Grid,
  Paper,
  Typography,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Radio,
  RadioGroup,
  Alert,
  CircularProgress,
  Divider,
  Badge,
  Tabs,
  Tab,
  InputAdornment,
  List,
  ListItem,
  ListItemText,
  FormControlLabel,
} from '@mui/material';
import {
  Add,
  Remove,
  Search,
  CreditCard,
  AccountBalanceWallet,
  AttachMoney,
  Delete,
  Restore,
  Print,
  Email,
  QrCodeScanner,
  Refresh,
  FiberManualRecord,
} from '@mui/icons-material';
import { posService, Product, Payment } from '../services/posService';
import { receiptsService } from '../services/receiptsService';
import { useAppTranslation } from '../contexts/LocaleContext';
import { formatCurrency } from '../utils/format';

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
      id={`pos-tabpanel-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
}

interface StoredUser {
  id?: string;
  email?: string;
  role?: string;
  firstName?: string;
  lastName?: string;
}

interface ApiError {
  response?: {
    status?: number;
    data?: {
      message?: string;
    };
  };
  message?: string;
}

/**
 * Safely parse JSON from localStorage with fallback
 * @param key - localStorage key
 * @param fallback - Default value if parsing fails
 * @returns Parsed value or fallback
 */
function safeParseLocalStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === undefined || raw === '') {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    console.warn(`[POS] Failed to parse localStorage key "${key}", using fallback`);
    return fallback;
  }
}

export default function POS() {
  const queryClient = useQueryClient();
  const { t } = useAppTranslation('pos');
  const [searchTerm, setSearchTerm] = useState('');
  const [cartId, setCartId] = useState<string | null>(null);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [heldCartsDialogOpen, setHeldCartsDialogOpen] = useState(false);
  const [receiptDialogOpen, setReceiptDialogOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'digital_wallet' | 'split'>('cash');
  const [splitPaymentMethod, setSplitPaymentMethod] = useState<'cash' | 'card' | 'digital_wallet'>('cash');
  const [cashReceived, setCashReceived] = useState<string>('');
  const [cardReference, setCardReference] = useState('');
  const [notes] = useState('');
  const [lastSaleId, setLastSaleId] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [payments, setPayments] = useState<Array<{ amount: string; method: 'cash' | 'card' | 'digital_wallet'; reference?: string }>>([]);

  // Get current user from localStorage safely
  const currentUser: StoredUser = safeParseLocalStorage<StoredUser>('user', {});
  const locationId = localStorage.getItem('locationId') || 'default';

  // Check if user is logged in
  const isLoggedIn = !!currentUser?.id && !!localStorage.getItem('token');

  // Debug logging
  useEffect(() => {
    console.log('[POS] Auth check:', {
      isLoggedIn,
      hasUser: !!currentUser?.id,
      hasToken: !!localStorage.getItem('token'),
      currentUser,
      locationId
    });
  }, [isLoggedIn, currentUser, locationId]);

  // Create cart on mount
  useEffect(() => {
    // Don't create cart if user is not logged in
    if (!isLoggedIn) {
      console.error('[POS] User not logged in, redirecting to login...');
      setError(t('messages.pleaseLogin'));
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
      return;
    }

    const createInitialCart = async () => {
      console.log('[POS] Creating cart with:', { locationId, employeeId: currentUser.id });
      try {
        const cart = await posService.createCart({
          locationId,
          employeeId: currentUser.id || 'employee-1',
        });
        console.log('[POS] Cart created successfully:', cart.id);
        setCartId(cart.id);
      } catch (err: unknown) {
        console.error('[POS] Cart creation failed:', err);
        const apiError = err as ApiError;
        // If 401, redirect to login
        if (apiError.response?.status === 401) {
          setError(t('messages.sessionExpired'));
          setTimeout(() => {
            window.location.href = '/login';
          }, 2000);
        } else {
          const errorMessage = apiError.response?.data?.message || t('errors.noCart');
          console.error('[POS] Error details:', errorMessage);
          setError(errorMessage + ' (Check console for details)');
        }
      }
    };
    createInitialCart();
  }, [locationId, currentUser.id, isLoggedIn, t]);

  // Search products - load all products initially, filter when user types
  const { data: products, isLoading: searching } = useQuery({
    queryKey: ['pos-products', searchTerm, locationId],
    queryFn: () => posService.searchProducts(searchTerm || '', locationId, 100),
    enabled: !!cartId, // Enable once cart is created
  });

  // Get cart
  const { data: cart, refetch: refetchCart } = useQuery({
    queryKey: ['pos-cart', cartId],
    queryFn: () => posService.getCart(cartId!),
    enabled: !!cartId,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Get held carts
  const { data: heldCarts } = useQuery({
    queryKey: ['pos-held-carts'],
    queryFn: () => posService.getHeldCarts(),
  });

  // Add to cart mutation
  const addToCartMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      posService.addToCart(cartId!, productId, quantity),
    onSuccess: () => {
      refetchCart();
      setSuccess(t('messages.productAdded'));
      setTimeout(() => setSuccess(null), 2000);
    },
    onError: (err: unknown) => {
      const apiError = err as ApiError;
      setError(apiError.response?.data?.message || t('messages.failedToAdd'));
      setTimeout(() => setError(null), 3000);
    },
  });

  // Update cart item mutation
  const updateCartItemMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      posService.updateCartItem(cartId!, productId, quantity),
    onSuccess: () => {
      refetchCart();
    },
  });

  // Remove from cart mutation
  const removeFromCartMutation = useMutation({
    mutationFn: (productId: string) => posService.removeFromCart(cartId!, productId),
    onSuccess: () => {
      refetchCart();
    },
  });

  // Checkout mutation
  const checkoutMutation = useMutation({
    mutationFn: async (payments: Payment[]) => {
      if (!cart) throw new Error('No cart');
      return posService.checkout({
        cartId: cart.id,
        locationId: cart.locationId,
        employeeId: cart.employeeId,
        payments,
        notes,
      });
    },
    onSuccess: (data) => {
      setLastSaleId(data.saleId);
      setPaymentDialogOpen(false);
      setReceiptDialogOpen(true);

      // Create new cart
      posService.createCart({
        locationId,
        employeeId: currentUser.id || 'employee-1',
      }).then((newCart) => {
        setCartId(newCart.id);
        queryClient.setQueryData(['pos-cart', newCart.id], newCart);
      });

      setSuccess(t('receipt.success'));
      setTimeout(() => setSuccess(null), 3000);
    },
    onError: (err: unknown) => {
      const apiError = err as ApiError;
      setError(apiError.response?.data?.message || t('messages.checkoutFailed'));
      setTimeout(() => setError(null), 5000);
    },
  });

  // Hold cart mutation
  const holdCartMutation = useMutation({
    mutationFn: (reason?: string) => posService.holdCart(cartId!, reason),
    onSuccess: () => {
      setCartId(null);
      setHeldCartsDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['pos-held-carts'] });

      // Create new cart
      posService.createCart({
        locationId,
        employeeId: currentUser.id || 'employee-1',
      }).then((newCart) => {
        setCartId(newCart.id);
      });

      setSuccess(t('messages.cartHeld'));
      setTimeout(() => setSuccess(null), 2000);
    },
  });

  // Restore cart mutation
  const restoreCartMutation = useMutation({
    mutationFn: (heldCartId: string) => posService.restoreCart(heldCartId),
    onSuccess: (newCart) => {
      setCartId(newCart.id);
      queryClient.setQueryData(['pos-cart', newCart.id], newCart);
      queryClient.invalidateQueries({ queryKey: ['pos-held-carts'] });
      setHeldCartsDialogOpen(false);
      setSuccess(t('messages.cartRestored'));
      setTimeout(() => setSuccess(null), 2000);
    },
  });

  const handleAddToCart = (product: Product) => {
    if (!cartId) return;
    addToCartMutation.mutate({ productId: product.id, quantity: 1 });
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    const item = cart?.items.find((i) => i.productId === productId);
    if (!item) return;
    updateCartItemMutation.mutate({ productId, quantity: item.quantity + delta });
  };

  const handleRemoveItem = (productId: string) => {
    removeFromCartMutation.mutate(productId);
  };

  const handleCheckout = () => {
    setPaymentDialogOpen(true);
    setPayments([]); // Reset payments when opening checkout
  };

  const handleCompletePayment = () => {
    if (!cart || cart.items.length === 0) return;

    const total = cart.total;
    let finalPayments: Payment[] = [];

    if (paymentMethod === 'split') {
      // For split payments, validate the payments array
      const totalPaid = payments.reduce((sum, p) => sum + parseFloat(p.amount || '0'), 0);
      if (totalPaid < total) {
        setError(t('messages.insufficientPayment', { total: total.toFixed(2), paid: totalPaid.toFixed(2) }));
        return;
      }
      finalPayments = payments.map(p => ({
        amount: parseFloat(p.amount),
        method: p.method,
        reference: p.reference,
      }));
    } else if (paymentMethod === 'cash') {
      const received = parseFloat(cashReceived) || 0;
      if (received < total) {
        setError(t('messages.insufficientCash'));
        return;
      }
      finalPayments = [{ amount: received, method: 'cash' }];
    } else if (paymentMethod === 'card') {
      finalPayments = [{ amount: total, method: 'card', reference: cardReference }];
    } else if (paymentMethod === 'digital_wallet') {
      finalPayments = [{ amount: total, method: 'digital_wallet', reference: cardReference }];
    }

    checkoutMutation.mutate(finalPayments);
  };

  const handleAddPayment = () => {
    const total = cart?.total || 0;
    const totalPaid = payments.reduce((sum, p) => sum + parseFloat(p.amount || '0'), 0);
    const remaining = total - totalPaid;

    if (splitPaymentMethod === 'cash') {
      const amount = parseFloat(cashReceived) || 0;
      if (amount > 0) {
        setPayments([...payments, { amount: cashReceived, method: 'cash' }]);
        setCashReceived('');
      }
    } else if (splitPaymentMethod === 'card' || splitPaymentMethod === 'digital_wallet') {
      if (cardReference) {
        setPayments([...payments, { 
          amount: remaining.toFixed(2), 
          method: splitPaymentMethod, 
          reference: cardReference 
        }]);
        setCardReference('');
      }
    }
  };

  const handleRemovePayment = (index: number) => {
    setPayments(payments.filter((_, i) => i !== index));
  };

  const getTotalPaid = () => {
    return payments.reduce((sum, p) => sum + parseFloat(p.amount || '0'), 0);
  };

  const handlePrintReceipt = () => {
    if (lastSaleId) {
      receiptsService.printToThermal(lastSaleId);
    }
  };

  const handleEmailReceipt = () => {
    setSuccess('Receipt sent via email');
    setTimeout(() => setSuccess(null), 2000);
  };

  const handleHoldCart = () => {
    holdCartMutation.mutate(notes || 'Customer requested hold');
  };

  const handleRestoreCart = (heldCartId: string) => {
    restoreCartMutation.mutate(heldCartId);
  };

  const handleBarcodeScan = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && barcodeInput.trim()) {
      e.preventDefault();
      posService.scanBarcode(barcodeInput.trim(), locationId)
        .then((product) => {
          handleAddToCart(product);
          setBarcodeInput('');
        })
        .catch(() => {
          setError(t('messages.productNotFound'));
          setTimeout(() => setError(null), 2000);
        });
    }
  }, [barcodeInput, locationId, t]);

  const cartTotal = cart?.total || 0;
  const cartSubtotal = cart?.subtotal || 0;
  const cartTax = cart?.taxAmount || 0;

  return (
    <Box sx={{ p: 3, height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4">{t('title')}</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<FiberManualRecord />}
            onClick={() => setHeldCartsDialogOpen(true)}
            disabled={!cartId}
          >
            {t('actions.viewHeldCarts')}
            {heldCarts && heldCarts.length > 0 && (
              <Badge badgeContent={heldCarts.length} color="error" sx={{ ml: 1 }}>
                {t('cart.holdCart')}
              </Badge>
            )}
          </Button>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => cartId && refetchCart()}
          >
            {t('actions.refresh')}
          </Button>
        </Box>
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

      <Grid container spacing={2} sx={{ height: 'calc(100% - 60px)' }}>
        {/* Product Selection */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2, height: '100%', overflow: 'auto' }}>
            {/* Search and Barcode */}
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <TextField
                fullWidth
                placeholder={t('products.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                sx={{ width: 250 }}
                placeholder={t('products.barcodePlaceholder')}
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                onKeyDown={handleBarcodeScan}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <QrCodeScanner />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            {/* Categories */}
            <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)} sx={{ mb: 2 }}>
              <Tab label={t('products.allCategories')} />
              <Tab label={t('categories.electronics')} />
              <Tab label={t('categories.accessories')} />
              <Tab label={t('categories.components')} />
            </Tabs>

            <TabPanel value={tabValue} index={0}>
              {searching ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                  <CircularProgress />
                </Box>
              ) : products && products.length > 0 ? (
                <Grid container spacing={2}>
                  {products.map((product) => (
                    <Grid item xs={6} sm={4} md={3} key={product.id}>
                      <Paper
                        sx={{
                          p: 2,
                          textAlign: 'center',
                          cursor: 'pointer',
                          '&:hover': { bgcolor: 'action.hover', boxShadow: 2 },
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                        }}
                        onClick={() => handleAddToCart(product)}
                      >
                        <Box>
                          <Typography variant="body2" noWrap sx={{ mb: 1, fontWeight: 500 }}>
                            {product.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" noWrap>
                            {product.sku}
                          </Typography>
                        </Box>
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="subtitle1" color="primary" sx={{ fontWeight: 600 }}>
                            {formatCurrency(product.price)}
                          </Typography>
                          <Chip
                            size="small"
                            label={product.available ? `${product.stock} ${t('cart.items')}` : t('products.outOfStock')}
                            color={product.available ? 'success' : 'error'}
                            sx={{ mt: 0.5 }}
                          />
                        </Box>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              ) : searchTerm.length >= 2 ? (
                <Typography color="text.secondary" align="center" sx={{ p: 4 }}>
                  {t('products.noProducts')}
                </Typography>
              ) : (
                <Typography color="text.secondary" align="center" sx={{ p: 4 }}>
                  {t('products.searchHint')}
                </Typography>
              )}
            </TabPanel>
          </Paper>
        </Grid>

        {/* Cart */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              {t('cart.title')}
            </Typography>

            <TableContainer sx={{ flex: 1, overflow: 'auto' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t('table.item')}</TableCell>
                    <TableCell align="right">{t('table.qty')}</TableCell>
                    <TableCell align="right">{t('table.total')}</TableCell>
                    <TableCell align="right"></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {cart?.items.map((item) => (
                    <TableRow key={item.productId}>
                      <TableCell>
                        <Typography variant="body2" noWrap>
                          {item.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatCurrency(item.price)} {t('table.each')}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
                          <IconButton
                            size="small"
                            onClick={() => handleUpdateQuantity(item.productId, -1)}
                            disabled={item.quantity <= 1}
                          >
                            <Remove fontSize="small" />
                          </IconButton>
                          <Typography variant="body2" sx={{ minWidth: 24, textAlign: 'center' }}>
                            {item.quantity}
                          </Typography>
                          <IconButton
                            size="small"
                            onClick={() => handleUpdateQuantity(item.productId, 1)}
                          >
                            <Add fontSize="small" />
                          </IconButton>
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2">{formatCurrency(item.total)}</Typography>
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleRemoveItem(item.productId)}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!cart?.items || cart.items.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={4} align="center" color="text.secondary" sx={{ py: 4 }}>
                        {t('cart.empty')}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <Divider sx={{ my: 1 }} />

            <Box sx={{ mt: 'auto' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="body2">{t('cart.subtotal')}:</Typography>
                <Typography variant="body2">{formatCurrency(cartSubtotal)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="body2">{t('cart.tax')}:</Typography>
                <Typography variant="body2">{formatCurrency(cartTax)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6">{t('cart.total')}:</Typography>
                <Typography variant="h6" color="primary">
                  {formatCurrency(cartTotal)}
                </Typography>
              </Box>

              <Button
                fullWidth
                variant="contained"
                size="large"
                disabled={!cartId || !cart?.items || cart.items.length === 0}
                onClick={handleCheckout}
                sx={{ mb: 1 }}
              >
                {t('cart.checkout')}
              </Button>

              <Button
                fullWidth
                variant="outlined"
                onClick={handleHoldCart}
                disabled={!cartId || !cart?.items || cart.items.length === 0}
                startIcon={<FiberManualRecord />}
              >
                {t('cart.holdCart')}
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Payment Dialog */}
      <Dialog open={paymentDialogOpen} onClose={() => setPaymentDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t('payment.title')}</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography variant="h5" sx={{ mb: 3, textAlign: 'center', color: 'primary.main' }}>
              {t('cart.total')}: {formatCurrency(cartTotal)}
            </Typography>

            <FormControl component="fieldset" fullWidth sx={{ mb: 3 }}>
              <RadioGroup
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as 'cash' | 'card' | 'digital_wallet' | 'split')}
              >
                <FormControlLabel
                  value="cash"
                  control={<Radio />}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AttachMoney /> {t('payment.cash')}
                    </Box>
                  }
                />
                <FormControlLabel
                  value="card"
                  control={<Radio />}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CreditCard /> {t('payment.card')}
                    </Box>
                  }
                />
                <FormControlLabel
                  value="digital_wallet"
                  control={<Radio />}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AccountBalanceWallet /> {t('payment.digitalWallet')}
                    </Box>
                  }
                />
                <FormControlLabel
                  value="split"
                  control={<Radio />}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CreditCard /> {t('payment.split')}
                    </Box>
                  }
                />
              </RadioGroup>
            </FormControl>

            {paymentMethod === 'split' ? (
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  {t('payment.addPayments')} {t('cart.total')}: {formatCurrency(cartTotal)}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <FormControl sx={{ minWidth: 120 }}>
                    <InputLabel>{t('payment.method')}</InputLabel>
                    <Select
                      value={splitPaymentMethod}
                      label={t('payment.method')}
                      onChange={(e) => setSplitPaymentMethod(e.target.value as 'cash' | 'card' | 'digital_wallet')}
                      size="small"
                    >
                      <MenuItem value="cash">{t('payment.cash')}</MenuItem>
                      <MenuItem value="card">{t('payment.card')}</MenuItem>
                      <MenuItem value="digital_wallet">{t('payment.digitalWallet')}</MenuItem>
                    </Select>
                  </FormControl>
                  {splitPaymentMethod === 'cash' ? (
                    <TextField
                      type="number"
                      placeholder={t('common.amount')}
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                      size="small"
                      InputProps={{ startAdornment: <InputAdornment position="start">{formatCurrency(0).replace(/[\d.]+/g, '').trim() || '$'}</InputAdornment> }}
                    />
                  ) : (
                    <TextField
                      placeholder={t('payment.reference')}
                      value={cardReference}
                      onChange={(e) => setCardReference(e.target.value)}
                      size="small"
                    />
                  )}
                  <Button variant="contained" onClick={handleAddPayment} startIcon={<Add />}>
                    {t('actions.add')}
                  </Button>
                </Box>
                {payments.length > 0 && (
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    {payments.map((payment, index) => (
                      <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Box>
                          <Chip size="small" label={t(`payment.${payment.method}`)} sx={{ mr: 1 }} />
                          <Typography variant="body2" component="span">
                            {formatCurrency(parseFloat(payment.amount))}
                            {payment.reference && ` (${t('payment.reference')}: ${payment.reference})`}
                          </Typography>
                        </Box>
                        <IconButton size="small" color="error" onClick={() => handleRemovePayment(index)}>
                          <Delete fontSize="small" />
                        </IconButton>
                      </Box>
                    ))}
                    <Divider sx={{ my: 1 }} />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="subtitle2">{t('payment.totalPaid')}:</Typography>
                      <Typography variant="subtitle2" color={getTotalPaid() >= cartTotal ? 'success.main' : 'warning.main'}>
                        {formatCurrency(getTotalPaid())} / {formatCurrency(cartTotal)}
                      </Typography>
                    </Box>
                  </Paper>
                )}
              </Box>
            ) : (
              <>
                {paymentMethod === 'cash' && (
                  <TextField
                    fullWidth
                    label={t('payment.cashReceived')}
                    type="number"
                    value={cashReceived}
                    onChange={(e) => setCashReceived(e.target.value)}
                    sx={{ mb: 2 }}
                    InputProps={{
                      startAdornment: <InputAdornment position="start">{formatCurrency(0).replace(/[\d.]+/g, '').trim() || '$'}</InputAdornment>,
                    }}
                  />
                )}

                {(paymentMethod === 'card' || paymentMethod === 'digital_wallet') && (
                  <TextField
                    fullWidth
                    label={t('payment.cardReference')}
                    value={cardReference}
                    onChange={(e) => setCardReference(e.target.value)}
                    sx={{ mb: 2 }}
                  />
                )}

                {paymentMethod === 'cash' && cashReceived && (
                  <Alert severity="info" sx={{ mb: 2 }}>
                    {t('payment.change')}: {formatCurrency(parseFloat(cashReceived) - cartTotal)}
                  </Alert>
                )}
              </>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPaymentDialogOpen(false)}>{t('payment.cancel')}</Button>
          <Button
            variant="contained"
            onClick={handleCompletePayment}
            disabled={checkoutMutation.isPending}
          >
            {checkoutMutation.isPending ? <CircularProgress size={24} /> : t('payment.completePayment')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Held Carts Dialog */}
      <Dialog open={heldCartsDialogOpen} onClose={() => setHeldCartsDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{t('heldCarts.title')}</DialogTitle>
        <DialogContent>
          {heldCarts && heldCarts.length > 0 ? (
            <List>
              {heldCarts.map((heldCart) => (
                <ListItem
                  key={heldCart.id}
                  secondaryAction={
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleRestoreCart(heldCart.id)}
                      startIcon={<Restore />}
                    >
                      {t('heldCarts.restore')}
                    </Button>
                  }
                >
                  <ListItemText
                    primary={`${t('heldCarts.cartId')} ${heldCart.cart.id.slice(-8)}`}
                    secondary={
                      <>
                        <Typography variant="body2" component="span">
                          {t('heldCarts.heldAt')}: {new Date(heldCart.heldAt).toLocaleString()}
                        </Typography>
                        <br />
                        <Typography variant="body2" component="span">
                          {t('heldCarts.reason')}: {heldCart.reason || t('common.notAvailable')}
                        </Typography>
                        <br />
                        <Typography variant="body2" component="span" color="primary">
                          {t('heldCarts.total')}: {formatCurrency(heldCart.cart.total)} ({heldCart.cart.items.length} {t('cart.items')})
                        </Typography>
                      </>
                    }
                  />
                </ListItem>
              ))}
            </List>
          ) : (
            <Typography color="text.secondary" align="center" sx={{ p: 4 }}>
              {t('heldCarts.noHeldCarts')}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setHeldCartsDialogOpen(false)}>{t('actions.close')}</Button>
        </DialogActions>
      </Dialog>

      {/* Receipt Dialog */}
      <Dialog open={receiptDialogOpen} onClose={() => setReceiptDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t('receipt.title')}</DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <Typography variant="h6" color="success.main" sx={{ mb: 1 }}>
              {t('receipt.paymentSuccessful')}
            </Typography>
            {lastSaleId && (
              <>
                <Typography variant="body2" color="text.secondary">
                  {t('receipt.invoice')}: {cart?.id}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('receipt.amount')}: {formatCurrency(cartTotal)}
                </Typography>
              </>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ flexDirection: 'column', gap: 1 }}>
          <Button
            fullWidth
            variant="contained"
            startIcon={<Print />}
            onClick={handlePrintReceipt}
          >
            {t('receipt.printReceipt')}
          </Button>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<Email />}
            onClick={handleEmailReceipt}
          >
            {t('receipt.emailReceipt')}
          </Button>
          <Button
            fullWidth
            variant="outlined"
            onClick={() => setReceiptDialogOpen(false)}
          >
            {t('receipt.newSale')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
