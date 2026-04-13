import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  Stack,
  Chip,
  Link,
} from '@mui/material';
import { AttachMoney, ShoppingBag, TrendingUp } from '@mui/icons-material';
import { formatCurrency, formatNumber, truncateText } from '../../utils/format';

export interface TopProduct {
  id: string;
  name: string;
  sales: number;
  revenue: number;
}

export interface TopProductsProps {
  products: TopProduct[];
  loading?: boolean;
  maxProducts?: number;
}

/**
 * TopProducts - Displays a table of best-selling products
 * 
 * Features:
 * - Product name with link
 * - Sales count with visual indicator
 * - Revenue amount
 * - Progress bar showing relative performance
 * - Loading skeleton state
 */
export default function TopProducts({
  products,
  loading = false,
  maxProducts = 5,
}: TopProductsProps) {
  const displayProducts = products.slice(0, maxProducts);
  const maxRevenue = Math.max(...products.map((p) => p.revenue), 1);

  if (loading) {
    return (
      <Card>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <TrendingUp sx={{ color: 'primary.main' }} />
              <Typography variant="h6" fontWeight={600}>
                Top Products
              </Typography>
            </Stack>
            <Box
              sx={{
                height: 24,
                width: 80,
                bgcolor: 'grey.100',
                borderRadius: 0.5,
              }}
            />
          </Stack>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ borderBottom: 'none' }}>
                    <Box sx={{ height: 16, width: 100, bgcolor: 'grey.100', borderRadius: 0.5 }} />
                  </TableCell>
                  <TableCell sx={{ borderBottom: 'none' }} align="right">
                    <Box sx={{ height: 16, width: 60, bgcolor: 'grey.100', borderRadius: 0.5 }} />
                  </TableCell>
                  <TableCell sx={{ borderBottom: 'none' }} align="right">
                    <Box sx={{ height: 16, width: 80, bgcolor: 'grey.100', borderRadius: 0.5 }} />
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Array.from({ length: 5 }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Stack direction="row" alignItems="center" spacing={1.5}>
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: 1,
                            bgcolor: 'grey.100',
                          }}
                        />
                        <Box sx={{ flex: 1 }}>
                          <Box
                            sx={{
                              height: 14,
                              width: 120,
                              bgcolor: 'grey.100',
                              borderRadius: 0.5,
                              mb: 0.5,
                            }}
                          />
                          <Box
                            sx={{
                              height: 10,
                              width: 60,
                              bgcolor: 'grey.100',
                              borderRadius: 0.5,
                            }}
                          />
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ height: 16, width: 50, bgcolor: 'grey.100', borderRadius: 0.5 }} />
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ height: 16, width: 70, bgcolor: 'grey.100', borderRadius: 0.5 }} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    );
  }

  if (products.length === 0) {
    return (
      <Card>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <TrendingUp sx={{ color: 'primary.main' }} />
              <Typography variant="h6" fontWeight={600}>
                Top Products
              </Typography>
            </Stack>
          </Stack>
          <Box
            sx={{
              py: 6,
              textAlign: 'center',
              bgcolor: 'grey.50',
              borderRadius: 1,
            }}
          >
            <ShoppingBag sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
            <Typography color="text.secondary">No sales data available</Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <TrendingUp sx={{ color: 'primary.main' }} />
            <Typography variant="h6" fontWeight={600}>
              Top Products
            </Typography>
          </Stack>
          <Chip
            label="This Month"
            size="small"
            variant="outlined"
            color="primary"
          />
        </Stack>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ borderBottom: 'none', fontWeight: 600 }}>Product</TableCell>
                <TableCell sx={{ borderBottom: 'none', fontWeight: 600 }} align="right">
                  <Stack direction="row" justifyContent="flex-end" alignItems="center" spacing={0.5}>
                    <ShoppingBag fontSize="small" />
                    <span>Sales</span>
                  </Stack>
                </TableCell>
                <TableCell sx={{ borderBottom: 'none', fontWeight: 600 }} align="right">
                  <Stack direction="row" justifyContent="flex-end" alignItems="center" spacing={0.5}>
                    <AttachMoney fontSize="small" />
                    <span>Revenue</span>
                  </Stack>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {displayProducts.map((product, index) => {
                const progress = (product.revenue / maxRevenue) * 100;
                const rank = index + 1;

                return (
                  <TableRow
                    key={product.id}
                    hover
                    sx={{
                      '&:last-child td, &:last-child th': { border: 0 },
                    }}
                  >
                    <TableCell>
                      <Stack direction="row" alignItems="center" spacing={1.5}>
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: 1,
                            bgcolor: rank === 1 ? 'warning.light' : rank === 2 ? 'grey.200' : rank === 3 ? 'grey.300' : 'grey.100',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 'bold',
                            fontSize: '0.75rem',
                            color: rank <= 3 ? 'warning.dark' : 'text.secondary',
                          }}
                        >
                          {rank}
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Link
                            href={`/products/${product.id}`}
                            underline="hover"
                            sx={{
                              fontWeight: 500,
                              color: 'text.primary',
                              display: 'block',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {truncateText(product.name, 30)}
                          </Link>
                          <LinearProgress
                            variant="determinate"
                            value={progress}
                            sx={{
                              mt: 0.5,
                              height: 4,
                              borderRadius: 2,
                              bgcolor: 'grey.100',
                              '& .MuiLinearProgress-bar': {
                                bgcolor: rank === 1 ? 'warning.main' : 'primary.main',
                              },
                            }}
                          />
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight={600}>
                        {formatNumber(product.sales)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        color="success.main"
                      >
                        {formatCurrency(product.revenue)}
                      </Typography>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
}
